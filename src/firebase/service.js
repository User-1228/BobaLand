// Firebase Service Layer: Authentication, Cloud Firestore Profiles & Leaderboard, and Duo Realtime Database

const FirebaseService = {
  roomRef: null,
  roomListener: null,
  presenceRef: null,
  presenceListener: null,
  myPresenceRef: null,
  inviteRef: null,
  inviteListener: null,
  lastSentInviteTarget: null,
  disconnectTimer: null,
  explicitSignOut: false,
  authReady: false,

  isAvailable() {
    return typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length > 0;
  },

  getAuth() {
    return this.isAvailable() ? firebase.auth() : null;
  },

  getDb() {
    return this.isAvailable() ? firebase.firestore() : null;
  },

  getRtdb() {
    if (!this.isAvailable()) return null;
    try {
      return firebase.database();
    } catch (e) {
      console.warn('Realtime Database init failed:', e);
      return null;
    }
  },

  friendlyAuthError(err) {
    const code = err && err.code ? err.code : '';
    if (code === 'auth/email-already-in-use') return t('auth_err_email_in_use');
    if (code === 'auth/user-not-found') return t('auth_err_user_not_found');
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return t('auth_err_wrong_creds');
    }
    if (code === 'auth/weak-password') return t('auth_err_weak_pw');
    if (code === 'auth/invalid-email') return t('auth_err_email');
    if (code === 'auth/network-request-failed') return t('auth_err_network');
    if (code === 'auth/too-many-requests') return t('auth_err_too_many');
    return (err && err.message) || t('auth_err_generic');
  },

  initAuthListener() {
    const auth = this.getAuth();
    if (!auth) return;

    auth.onAuthStateChanged(async (user) => {
      this.authReady = true;
      if (!user) {
        this.explicitSignOut = false;
        GameState.currentUid = null;
        return;
      }
      GameState.currentUid = user.uid;
      if (this.explicitSignOut) {
        this.explicitSignOut = false;
        return;
      }
      // Auto-restore session on page refresh if still on Welcome screen
      if (GameState.screen === SCREENS.WELCOME && !GameState.authLoading && !this._authBusy) {
        try {
          await this.loadOrCreateUserProfile(user, user.displayName || 'Player');
          GameState.screen = SCREENS.DASHBOARD;
          WelcomeScreen.closeModal();
        } catch (e) {
          console.warn('Auto-restore profile failed:', e);
        }
      }
    });
  },

  waitForAuthReady(timeoutMs = 2000) {
    if (this.authReady) return Promise.resolve();
    const auth = this.getAuth();
    if (!auth) return Promise.resolve();
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve();
        }
      }, timeoutMs);
      const unsub = auth.onAuthStateChanged(() => {
        this.authReady = true;
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          if (typeof unsub === 'function') unsub();
          resolve();
        }
      });
    });
  },

  async signUp(username, email, password, confirmPassword) {
    const auth = this.getAuth();
    const db = this.getDb();
    if (!auth) return { ok: false, error: t('auth_err_sdk_missing') };

    const cleanName = (username || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanName || cleanName.length < 2) {
      return { ok: false, error: t('auth_err_username_short') };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: t('auth_err_email') };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: t('auth_err_password_short') };
    }
    if (password !== confirmPassword) {
      return { ok: false, error: t('auth_err_mismatch') };
    }

    const unameKey = cleanName.toLowerCase();
    if (db) {
      try {
        const existingUname = await db.collection('usernames').doc(unameKey).get();
        if (existingUname.exists) {
          return { ok: false, error: t('auth_err_username_taken') };
        }
      } catch (e) {
        console.warn('Username availability check failed:', e);
      }
    }

    this._authBusy = true;
    try {
      const cred = await auth.createUserWithEmailAndPassword(cleanEmail, password);
      const user = cred.user;
      await user.updateProfile({ displayName: cleanName });

      if (db) {
        try {
          await db.collection('usernames').doc(unameKey).set({
            uid: user.uid,
            username: cleanName
          });
        } catch (e) {
          console.warn('Could not claim username registry doc:', e);
        }
      }

      await this.loadOrCreateUserProfile(user, cleanName);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: this.friendlyAuthError(err) };
    } finally {
      this._authBusy = false;
    }
  },

  async logIn(email, password) {
    const auth = this.getAuth();
    if (!auth) return { ok: false, error: 'Firebase SDK is not loaded.' };

    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address!' };
    }
    if (!password) return { ok: false, error: 'Please enter a password!' };

    this._authBusy = true;
    try {
      const cred = await auth.signInWithEmailAndPassword(cleanEmail, password);
      const user = cred.user;
      const fallbackName = user.displayName || cleanEmail.split('@')[0];
      await this.loadOrCreateUserProfile(user, fallbackName);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: this.friendlyAuthError(err) };
    } finally {
      this._authBusy = false;
    }
  },

  async logOut() {
    const auth = this.getAuth();
    const uid = (auth && auth.currentUser && auth.currentUser.uid) || GameState.currentUid;
    await this.leaveRoom();
    await this.cleanupPresenceAndInvites(uid);
    savePlayerSession();
    if (auth && auth.currentUser) {
      this.explicitSignOut = true;
      try {
        await auth.signOut();
      } catch (e) {
        console.warn('Sign out error:', e);
      }
    }
    GameState.currentUid = null;
  },

  async loadOrCreateUserProfile(user, displayName) {
    const db = this.getDb();
    let profile = null;

    if (db) {
      try {
        const doc = await db.collection('users').doc(user.uid).get();
        if (doc.exists) {
          profile = doc.data();
        }
      } catch (e) {
        console.warn('Firestore profile read failed:', e);
      }
    }

    if (!profile) {
      profile = createFreshProfile(displayName);
      if (db) {
        try {
          await db.collection('users').doc(user.uid).set(profile);
        } catch (e) {
          console.warn('Firestore initial profile write failed:', e);
        }
      }
    }

    if (profile.player && !profile.player.name) {
      profile.player.name = displayName;
    }

    GameState.currentUid = user.uid;
    applyProfileToState(profile, user.uid);
    savePlayerSession(true);
    this.syncLeaderboardEntry();
    this.registerPresence(user.uid, GameState.player.name || displayName);
  },

  buildSerializableProfile() {
    return {
      player: { ...GameState.player },
      unlockedDrinks: [...GameState.unlockedDrinks],
      unlockedToppings: [...GameState.unlockedToppings],
      ownedThemes: [...GameState.ownedThemes],
      equippedTheme: GameState.equippedTheme,
      ownedDecorations: [...GameState.ownedDecorations],
      equippedDecorations: [...GameState.equippedDecorations],
      upgrades: { ...GameState.upgrades },
      preOrders: GameState.preOrders.map((po) => ({ ...po, toppings: [...po.toppings] })),
      welcomeTutorialSeen: Boolean(GameState.welcomeTutorialSeen),
      updatedAt: Date.now()
    };
  },

  async saveProfileToCloud() {
    const db = this.getDb();
    const auth = this.getAuth();
    const user = auth && auth.currentUser;
    if (!db || !user) return;

    try {
      const payload = this.buildSerializableProfile();
      await db.collection('users').doc(user.uid).set(payload, { merge: true });
    } catch (e) {
      console.warn('Cloud profile save failed:', e);
    }
  },

  async syncLeaderboardEntry() {
    const db = this.getDb();
    const auth = this.getAuth();
    const user = auth && auth.currentUser;
    if (!db || !user) return;

    const username = GameState.player.name || user.displayName || 'Player';
    const coins = Math.max(0, Math.round(GameState.player.coins || 0));
    const day = Math.max(1, Math.round(GameState.player.day || 1));

    try {
      const ref = db.collection('leaderboard').doc(user.uid);
      const snap = await ref.get();
      if (!snap.exists) {
        // Respect security rule create cap (<= 500 on create)
        await ref.set({
          uid: user.uid,
          username,
          coins: Math.min(coins, 500),
          day,
          updatedAt: Date.now()
        });
      } else {
        const existing = snap.data();
        const nextCoins = Math.max(existing.coins || 0, coins);
        const nextDay = Math.max(existing.day || 1, day);
        await ref.update({
          uid: user.uid,
          username,
          coins: Math.min(nextCoins, (existing.coins || 0) + 1000),
          day: Math.min(nextDay, (existing.day || 1) + 1),
          updatedAt: Date.now()
        });
      }
    } catch (e) {
      console.warn('Leaderboard sync failed:', e);
    }
  },

  async fetchLeaderboard(limitCount = 15) {
    if (!this.isAvailable()) {
      return { ok: false, error: 'Cloud Firestore not available.', entries: [] };
    }
    await this.waitForAuthReady();
    const auth = this.getAuth();
    const user = auth && auth.currentUser;
    if (!user) {
      return { ok: false, error: 'Please log in with an online account to view the leaderboard.', entries: [] };
    }
    const db = this.getDb();
    if (!db) return { ok: false, error: 'Cloud Firestore not available.', entries: [] };

    try {
      const snap = await db
        .collection('leaderboard')
        .orderBy('coins', 'desc')
        .limit(limitCount)
        .get();
      const entries = [];
      let rank = 1;
      snap.forEach((doc) => {
        const d = doc.data();
        entries.push({
          uid: doc.id,
          rank: rank++,
          username: d.username || 'Player',
          coins: d.coins || 0,
          day: d.day || 1
        });
      });
      return { ok: true, entries };
    } catch (e) {
      console.warn('Fetch leaderboard failed:', e);
      return { ok: false, error: e.message || 'Could not load leaderboard.', entries: [] };
    }
  },

  // ======================== DUO MODE (REALTIME DATABASE) ========================

  generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  },

  async getAuthenticatedDuoIdentity() {
    if (!this.isAvailable()) {
      return {
        ok: false,
        error:
          (typeof window !== 'undefined' && window.FIREBASE_INIT_ERROR) ||
          'Firebase SDK is not loaded or initialized.'
      };
    }
    await this.waitForAuthReady();
    const auth = this.getAuth();
    const user = auth && auth.currentUser;
    if (!user) {
      return { ok: false, error: t('duo_err_login') };
    }
    GameState.currentUid = user.uid;

    let username = user.displayName || GameState.player.name || 'Player';
    let upgrades = typeof buildDefaultUpgrades === 'function' ? buildDefaultUpgrades() : { ...GameState.upgrades };
    const db = this.getDb();
    if (db) {
      try {
        const doc = await db.collection('users').doc(user.uid).get();
        if (doc.exists) {
          const data = doc.data();
          if (data.player && data.player.name) {
            username = data.player.name;
          }
          if (data.upgrades) {
            upgrades = { ...upgrades, ...data.upgrades };
          }
        }
      } catch (e) {
        console.warn('Could not read Firestore profile for Duo:', e);
      }
    }
    return { ok: true, user, username, upgrades };
  },

  async createRoom() {
    const ident = await this.getAuthenticatedDuoIdentity();
    if (!ident.ok) return ident;
    const { user, username: playerName, upgrades } = ident;

    const rtdb = this.getRtdb();
    if (!rtdb) return { ok: false, error: 'Realtime Database is not available. Check databaseURL in config.js.' };

    await this.leaveRoom();
    const code = this.generateRoomCode();
    const ref = rtdb.ref(`rooms/${code}`);

    const roomData = {
      code,
      hostUid: user.uid,
      status: 'waiting',
      createdAt: Date.now(),
      players: {
        [user.uid]: {
          name: playerName,
          upgrades,
          online: true,
          joinedAt: Date.now()
        }
      },
      gameState: null
    };

    try {
      await ref.set(roomData);
      ref.child(`players/${user.uid}/online`).onDisconnect().set(false);
      GameState.duo.roomCode = code;
      GameState.duo.hostUid = user.uid;
      GameState.duo.isHost = true;
      GameState.duo.status = 'waiting';
      GameState.duo.players = roomData.players;
      this.subscribeToRoom(code);
      this.updatePresenceStatus('in_room', code);
      return { ok: true, code };
    } catch (e) {
      return { ok: false, error: e.message || 'Failed to create room.' };
    }
  },

  async joinRoom(rawCode) {
    const ident = await this.getAuthenticatedDuoIdentity();
    if (!ident.ok) return ident;
    const { user, username: playerName, upgrades } = ident;

    const rtdb = this.getRtdb();
    if (!rtdb) return { ok: false, error: t('duo_err_rtdb') };

    const code = (rawCode || '').trim().toUpperCase();
    if (code.length < 4) return { ok: false, error: t('duo_err_valid_code') };
    if (GameState.duo.roomCode === code && GameState.duo.hostUid === user.uid) {
      return { ok: false, error: t('duo_err_self_host') };
    }

    await this.leaveRoom();
    const ref = rtdb.ref(`rooms/${code}`);

    try {
      const snap = await ref.once('value');
      if (!snap.exists()) {
        return { ok: false, error: t('duo_err_not_found', { code }) };
      }
      const room = snap.val();
      if (room.hostUid === user.uid) {
        return { ok: false, error: t('duo_err_self_host') };
      }

      const players = room.players || {};
      const existingUids = Object.keys(players);
      if (!existingUids.includes(user.uid) && existingUids.length >= 2) {
        return { ok: false, error: t('duo_err_full') };
      }

      await ref.child(`players/${user.uid}`).set({
        name: playerName,
        upgrades,
        online: true,
        joinedAt: Date.now()
      });
      ref.child(`players/${user.uid}/online`).onDisconnect().set(false);

      GameState.duo.roomCode = code;
      GameState.duo.hostUid = room.hostUid;
      GameState.duo.isHost = false;
      GameState.duo.status = room.status || 'waiting';
      GameState.duo.players = { ...players, [user.uid]: { name: playerName, upgrades, online: true } };
      this.subscribeToRoom(code);
      this.updatePresenceStatus('in_room', code);
      return { ok: true, code };
    } catch (e) {
      return { ok: false, error: e.message || 'Failed to join room.' };
    }
  },

  subscribeToRoom(code) {
    const rtdb = this.getRtdb();
    if (!rtdb) return;

    this.unsubscribeFromRoom();
    this.roomRef = rtdb.ref(`rooms/${code}`);
    this.roomListener = this.roomRef.on('value', (snap) => {
      if (!snap.exists()) {
        // Room was closed by host
        if (GameState.duo.roomCode) {
          showToast(t('duo_room_closed'));
          this.clearLocalDuoState();
          if (GameState.screen === SCREENS.WORKDAY && GameState.workday.mode === 'duo') {
            GameState.screen = SCREENS.DUO;
          }
        }
        return;
      }

      const room = snap.val();
      const prevPlayers = GameState.duo.players || {};
      const nextPlayers = room.players || {};
      const auth = this.getAuth();
      const myUid = (auth && auth.currentUser && auth.currentUser.uid) || GameState.currentUid;

      // Handle partner intentional exit
      if (room.gameState && room.gameState.exitedBy && room.gameState.exitedBy !== myUid) {
        showToast(t('duo_partner_left'));
        this.clearDisconnectTimer();
        this.leaveRoom();
        if (GameState.screen === SCREENS.WORKDAY) {
          GameState.screen = SCREENS.DASHBOARD;
        }
        return;
      }

      // Notify on partner disconnect / leave (with 10-second grace period during active gameplay)
      for (const uid of Object.keys(prevPlayers)) {
        if (uid !== myUid && prevPlayers[uid].online && (!nextPlayers[uid] || !nextPlayers[uid].online)) {
          if (room.status === 'playing' && GameState.screen === SCREENS.WORKDAY) {
            showToast(t('duo_partner_dc_wait', { name: prevPlayers[uid].name || 'Partner' }));
            this.startDisconnectGraceTimer();
          } else {
            showToast(t('duo_partner_dc_lobby', { name: prevPlayers[uid].name || 'Partner' }));
          }
        }
        if (uid !== myUid && prevPlayers[uid] && !prevPlayers[uid].online && nextPlayers[uid] && nextPlayers[uid].online) {
          if (this.disconnectTimer) {
            this.clearDisconnectTimer();
            showToast(t('duo_partner_reconnected', { name: nextPlayers[uid].name || 'Partner' }));
          }
        }
      }

      GameState.duo.players = nextPlayers;
      GameState.duo.hostUid = room.hostUid || null;
      GameState.duo.status = room.status || 'waiting';
      GameState.duo.isHost = Boolean(room.hostUid && myUid && room.hostUid === myUid);
      if (room.gameState && room.gameState.roles) {
        GameState.duo.roles = room.gameState.roles;
      }

      // Transition both players into Duo Workday when host starts
      if (room.status === 'playing' && GameState.screen === SCREENS.DUO) {
        if (typeof WorkdayScreen !== 'undefined') {
          WorkdayScreen.startDuoDay(room.gameState, nextPlayers);
          GameState.screen = SCREENS.WORKDAY;
        }
      }

      // Apply live Duo game state updates
      if (room.status === 'playing' && room.gameState && typeof WorkdayScreen !== 'undefined') {
        WorkdayScreen.applyDuoRemoteState(room.gameState, nextPlayers);
      }
    });
  },

  clearDisconnectTimer() {
    if (this.disconnectTimer) {
      clearTimeout(this.disconnectTimer);
      this.disconnectTimer = null;
    }
  },

  startDisconnectGraceTimer() {
    this.clearDisconnectTimer();
    this.disconnectTimer = setTimeout(async () => {
      this.disconnectTimer = null;
      if (GameState.workday.mode === 'duo' && GameState.screen === SCREENS.WORKDAY) {
        showToast('Partner did not reconnect. Session ended.');
        await this.leaveRoom();
        GameState.screen = SCREENS.DASHBOARD;
      }
    }, 10000);
  },

  async setDuoReady() {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    const uid = (this.getAuth()?.currentUser?.uid) || GameState.currentUid;
    if (!rtdb || !code || !uid) return;
    try {
      await rtdb.ref(`rooms/${code}/gameState/readyPlayers/${uid}`).set(true);
    } catch (e) {}
  },

  async setDuoPaused(paused) {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    const uid = (this.getAuth()?.currentUser?.uid) || GameState.currentUid;
    const name = GameState.player.name || 'Partner';
    if (!rtdb || !code || !uid) return;
    try {
      await rtdb.ref(`rooms/${code}/gameState`).update({
        pausedBy: paused ? uid : null,
        pausedByName: paused ? name : ''
      });
    } catch (e) {}
  },

  async triggerDuoExit() {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    const uid = (this.getAuth()?.currentUser?.uid) || GameState.currentUid;
    const name = GameState.player.name || 'Partner';
    if (rtdb && code && uid) {
      try {
        await rtdb.ref(`rooms/${code}/gameState`).update({
          exitedBy: uid,
          exitedByName: name
        });
      } catch (e) {}
    }
    await this.leaveRoom();
  },

  unsubscribeFromRoom() {
    if (this.roomRef && this.roomListener) {
      this.roomRef.off('value', this.roomListener);
    }
    this.roomRef = null;
    this.roomListener = null;
  },

  clearLocalDuoState() {
    this.clearDisconnectTimer();
    this.unsubscribeFromRoom();
    GameState.duo.roomCode = null;
    GameState.duo.hostUid = null;
    GameState.duo.isHost = false;
    GameState.duo.status = 'idle';
    GameState.duo.players = {};
    GameState.duo.roles = {};
  },

  async leaveRoom() {
    const rtdb = this.getRtdb();
    const auth = this.getAuth();
    const code = GameState.duo && GameState.duo.roomCode;
    const uid = (auth && auth.currentUser && auth.currentUser.uid) || GameState.currentUid;
    const isHost = Boolean(GameState.duo && GameState.duo.hostUid && uid === GameState.duo.hostUid);
    this.unsubscribeFromRoom();

    if (rtdb && code && uid) {
      try {
        const ref = rtdb.ref(`rooms/${code}`);
        await ref.child(`players/${uid}/online`).set(false);
        if (isHost && GameState.duo.status === 'waiting') {
          await ref.remove();
        }
      } catch (e) {
        console.warn('Leave room cleanup failed:', e);
      }
    }
    if (rtdb && this.lastSentInviteTarget) {
      try {
        await rtdb.ref(`invitations/${this.lastSentInviteTarget}`).remove();
      } catch (e) {}
      this.lastSentInviteTarget = null;
    }
    this.clearLocalDuoState();
    this.updatePresenceStatus('available', null);
  },

  // ======================== ONLINE PRESENCE & INVITATIONS ========================

  async registerPresence(uid, username) {
    const rtdb = this.getRtdb();
    if (!rtdb || !uid) return;

    const myRef = rtdb.ref(`presence/${uid}`);
    this.myPresenceRef = myRef;
    const status = GameState.duo && GameState.duo.roomCode ? 'in_room' : 'available';
    const roomCode = (GameState.duo && GameState.duo.roomCode) || null;

    try {
      await myRef.set({
        uid,
        username: username || GameState.player.name || 'Player',
        online: true,
        status,
        roomCode,
        updatedAt: Date.now()
      });
      myRef.onDisconnect().remove();
    } catch (e) {
      console.warn('Presence registration failed:', e);
    }

    // Subscribe to online players list
    if (this.presenceRef && this.presenceListener) {
      this.presenceRef.off('value', this.presenceListener);
    }
    this.presenceRef = rtdb.ref('presence');
    this.presenceListener = this.presenceRef.on('value', (snap) => {
      const val = snap.val() || {};
      const myUid = (this.getAuth()?.currentUser?.uid) || GameState.currentUid;
      const list = [];
      for (const [pUid, info] of Object.entries(val)) {
        if (pUid === myUid) continue;
        if (!info || info.online === false) continue;
        list.push({
          uid: pUid,
          username: info.username || 'Player',
          status: info.status === 'in_room' ? 'in_room' : 'available',
          roomCode: info.roomCode || null
        });
      }
      list.sort((a, b) => {
        if (a.status !== b.status) return a.status === 'available' ? -1 : 1;
        return a.username.localeCompare(b.username);
      });
      GameState.onlinePlayers = list;
    });

    // Subscribe to incoming invitation for this player
    if (this.inviteRef && this.inviteListener) {
      this.inviteRef.off('value', this.inviteListener);
    }
    this.inviteRef = rtdb.ref(`invitations/${uid}`);
    this.inviteListener = this.inviteRef.on('value', (snap) => {
      if (!snap.exists()) {
        GameState.incomingInvite = null;
        return;
      }
      const inv = snap.val();
      if (!inv || (inv.expiresAt && inv.expiresAt <= Date.now())) {
        GameState.incomingInvite = null;
        snap.ref.remove().catch(() => {});
        return;
      }
      // Do not interrupt an active solo workday; otherwise show invite popup
      if (GameState.screen === SCREENS.WORKDAY) {
        return;
      }
      GameState.incomingInvite = inv;
    });
  },

  async updatePresenceStatus(status, roomCode = null) {
    const rtdb = this.getRtdb();
    const auth = this.getAuth();
    const uid = (auth && auth.currentUser && auth.currentUser.uid) || GameState.currentUid;
    if (!rtdb || !uid) return;
    try {
      await rtdb.ref(`presence/${uid}`).update({
        online: true,
        status: status === 'in_room' ? 'in_room' : 'available',
        roomCode: roomCode || null,
        updatedAt: Date.now()
      });
    } catch (e) {}
  },

  async cleanupPresenceAndInvites(uid) {
    const rtdb = this.getRtdb();
    if (this.presenceRef && this.presenceListener) {
      this.presenceRef.off('value', this.presenceListener);
    }
    if (this.inviteRef && this.inviteListener) {
      this.inviteRef.off('value', this.inviteListener);
    }
    this.presenceRef = null;
    this.presenceListener = null;
    this.inviteRef = null;
    this.inviteListener = null;
    GameState.onlinePlayers = [];
    GameState.incomingInvite = null;

    if (rtdb && uid) {
      try {
        await rtdb.ref(`presence/${uid}`).remove();
        await rtdb.ref(`invitations/${uid}`).remove();
      } catch (e) {}
    }
  },

  async sendInvitation(targetUid, targetName) {
    const ident = await this.getAuthenticatedDuoIdentity();
    if (!ident.ok) return ident;
    const { user, username: myName } = ident;

    const rtdb = this.getRtdb();
    if (!rtdb) return { ok: false, error: 'Realtime Database is not available.' };
    if (!targetUid || targetUid === user.uid) {
      return { ok: false, error: t('duo_err_self_invite') };
    }

    try {
      const targetPresSnap = await rtdb.ref(`presence/${targetUid}`).once('value');
      const targetPres = targetPresSnap.val();
      if (!targetPres || targetPres.online === false || targetPres.status === 'in_room') {
        return { ok: false, error: t('duo_err_unavail', { name: targetName || 'Player' }) };
      }

      // Create or reuse host waiting room
      const hadRoom = Boolean(GameState.duo.roomCode && GameState.duo.isHost && GameState.duo.status === 'waiting');
      let roomCode = GameState.duo.roomCode;
      if (!hadRoom) {
        const created = await this.createRoom();
        if (!created.ok) return created;
        roomCode = created.code;
      }

      const now = Date.now();
      try {
        await rtdb.ref(`invitations/${targetUid}`).set({
          fromUid: user.uid,
          fromName: myName,
          toUid: targetUid,
          roomCode,
          createdAt: now,
          expiresAt: now + 30000
        });
      } catch (writeErr) {
        if (!hadRoom) {
          await this.leaveRoom();
        }
        const msg = (writeErr && (writeErr.code || writeErr.message)) || '';
        if (String(msg).toUpperCase().includes('PERMISSION')) {
          return { ok: false, error: t('duo_err_pending', { name: targetName || 'Player' }) };
        }
        throw writeErr;
      }
      this.lastSentInviteTarget = targetUid;
      showToast(t('duo_invite_sent', { name: targetName || 'Player' }));
      return { ok: true, roomCode };
    } catch (e) {
      return { ok: false, error: e.message || 'Failed to send invitation.' };
    }
  },

  async acceptInvitation() {
    const inv = GameState.incomingInvite;
    const rtdb = this.getRtdb();
    const auth = this.getAuth();
    const uid = (auth && auth.currentUser && auth.currentUser.uid) || GameState.currentUid;
    GameState.incomingInvite = null;

    if (rtdb && uid) {
      try {
        await rtdb.ref(`invitations/${uid}`).remove();
      } catch (e) {}
    }

    if (!inv || (inv.expiresAt && inv.expiresAt <= Date.now())) {
      showToast(t('duo_invite_expired'));
      return { ok: false, error: t('duo_invite_expired') };
    }

    const res = await this.joinRoom(inv.roomCode);
    if (!res.ok) {
      showToast(res.error || 'Could not join room.');
      return res;
    }

    GameState.screen = SCREENS.DUO;
    if (typeof DuoScreen !== 'undefined') {
      DuoScreen.syncInputPosition();
    }
    return { ok: true };
  },

  async declineInvitation(expired = false) {
    const rtdb = this.getRtdb();
    const auth = this.getAuth();
    const uid = (auth && auth.currentUser && auth.currentUser.uid) || GameState.currentUid;
    GameState.incomingInvite = null;

    if (rtdb && uid) {
      try {
        await rtdb.ref(`invitations/${uid}`).remove();
      } catch (e) {}
    }
    if (expired) {
      showToast(t('duo_invite_expired'));
    }
  },

  async startDuoGame(initialGameState) {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    if (!rtdb || !code) return;
    try {
      await rtdb.ref(`rooms/${code}`).update({
        status: 'playing',
        gameState: initialGameState
      });
    } catch (e) {
      console.warn('Failed to start Duo game:', e);
    }
  },

  syncDuoState(patch) {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    if (!rtdb || !code) return;
    rtdb.ref(`rooms/${code}/gameState`).update(patch).catch(() => {});
  },

  syncDuoDrink(drink) {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    if (!rtdb || !code) return;
    rtdb.ref(`rooms/${code}/gameState/drink`).set({
      temp: drink.temp || null,
      size: drink.size || null,
      teaBase: drink.teaBase || null,
      milk: Boolean(drink.milk),
      syrup: Boolean(drink.syrup),
      fruit: drink.fruit || 'None',
      sugar: drink.sugar || null,
      ice: drink.ice || null,
      toppings: [...(drink.toppings || [])],
      hasStraw: Boolean(drink.hasStraw),
      sealed: Boolean(drink.sealed)
    }).catch(() => {});
  },

  syncDuoPrep(prepId, prepObj) {
    const rtdb = this.getRtdb();
    const code = GameState.duo.roomCode;
    if (!rtdb || !code) return;
    rtdb.ref(`rooms/${code}/gameState/prep/${prepId}`).set({
      state: prepObj.state,
      elapsed: prepObj.elapsed,
      duration: prepObj.duration
    }).catch(() => {});
  }
};
