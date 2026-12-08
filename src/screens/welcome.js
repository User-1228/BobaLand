// Welcome Screen & Centered Login/Sign Up Popup (Procreate references 3 & 5)

const WelcomeScreen = {
  usernameInput: null,
  emailInput: null,
  passwordInput: null,
  confirmPasswordInput: null,

  // Button & modal layout in virtual 1280x720 coordinates
  btnLogin: { x: 388, y: 550, w: 222, h: 68 },
  btnSignup: { x: 672, y: 550, w: 222, h: 68 },
  btnLang: { x: 1218, y: 18, w: 38, h: 38 },
  langDropdownOpen: false,

  getLangDropdownRect() {
    return { x: 1122, y: 64, w: 134, h: 76 };
  },

  getModalRect() {
    if (GameState.authModal === 'signup') {
      return { x: 405, y: 76, w: 470, h: 556 };
    }
    return { x: 405, y: 145, w: 470, h: 390 };
  },

  getSubmitRect() {
    const m = this.getModalRect();
    return { x: m.x + 125, y: m.y + m.h - 68, w: 220, h: 46 };
  },

  getCloseRect() {
    const m = this.getModalRect();
    return { x: m.x + m.w - 33, y: m.y + 10, w: 24, h: 24 };
  },

  initInputs() {
    if (this.emailInput) return;

    const container = document.getElementById('game-container');

    const makeInput = (type, maxLen) => {
      const el = document.createElement('input');
      el.type = type;
      el.maxLength = maxLen;
      el.placeholder = '';
      el.className = 'boba-input';
      el.style.display = 'none';
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.submitAuth();
      });
      container.appendChild(el);
      return el;
    };

    this.usernameInput = makeInput('text', 16);
    this.emailInput = makeInput('email', 64);
    this.passwordInput = makeInput('password', 32);
    this.confirmPasswordInput = makeInput('password', 32);
  },

  syncInputsPosition() {
    this.initInputs();
    const shouldShow = GameState.screen === SCREENS.WELCOME && GameState.authModal !== null;

    if (!shouldShow) {
      this.usernameInput.style.display = 'none';
      this.emailInput.style.display = 'none';
      this.passwordInput.style.display = 'none';
      this.confirmPasswordInput.style.display = 'none';
      return;
    }

    const canvasEl = document.querySelector('#game-container canvas');
    if (!canvasEl) return;

    const rect = canvasEl.getBoundingClientRect();
    const containerRect = document.getElementById('game-container').getBoundingClientRect();
    const offsetX = rect.left - containerRect.left;
    const offsetY = rect.top - containerRect.top;
    const s = Viewport.scale;

    const placeInput = (el, vx, vy, vw, vh) => {
      el.style.display = 'block';
      el.style.left = `${offsetX + vx * s}px`;
      el.style.top = `${offsetY + vy * s}px`;
      el.style.width = `${vw * s}px`;
      el.style.height = `${vh * s}px`;
      el.style.fontSize = `${Math.max(12, 17 * s)}px`;
    };

    const m = this.getModalRect();
    if (GameState.authModal === 'signup') {
      placeInput(this.usernameInput, m.x + 30, m.y + 66, 404, 38);
      placeInput(this.emailInput, m.x + 30, m.y + 162, 404, 38);
      placeInput(this.passwordInput, m.x + 30, m.y + 258, 404, 38);
      placeInput(this.confirmPasswordInput, m.x + 30, m.y + 354, 404, 38);
    } else {
      this.usernameInput.style.display = 'none';
      this.confirmPasswordInput.style.display = 'none';
      placeInput(this.emailInput, m.x + 30, m.y + 88, 404, 42);
      placeInput(this.passwordInput, m.x + 30, m.y + 236, 404, 42);
    }
  },

  openModal(mode) {
    GameState.authModal = mode;
    GameState.authError = '';
    this.initInputs();
    this.usernameInput.value = '';
    this.emailInput.value = '';
    this.passwordInput.value = '';
    this.confirmPasswordInput.value = '';
    this.syncInputsPosition();
    setTimeout(() => {
      if (mode === 'signup') this.usernameInput.focus();
      else this.emailInput.focus();
    }, 30);
  },

  closeModal() {
    GameState.authModal = null;
    GameState.authError = '';
    this.syncInputsPosition();
  },

  async submitAuth() {
    if (GameState.authLoading) return;
    const username = (this.usernameInput?.value || '').trim();
    const email = (this.emailInput?.value || '').trim();
    const password = this.passwordInput?.value || '';
    const confirmPassword = this.confirmPasswordInput?.value || '';

    if (GameState.authModal === 'signup' && !username) {
      GameState.authError = t('auth_err_username');
      return;
    }
    if (!email || !email.includes('@')) {
      GameState.authError = t('auth_err_email');
      return;
    }
    if (!password) {
      GameState.authError = t('auth_err_password');
      return;
    }
    if (GameState.authModal === 'signup' && password !== confirmPassword) {
      GameState.authError = t('auth_err_mismatch');
      return;
    }

    GameState.authError = '';
    GameState.authLoading = true;

    if (typeof FirebaseService === 'undefined' || !FirebaseService.isAvailable()) {
      GameState.authLoading = false;
      GameState.authError =
        (typeof window !== 'undefined' && window.FIREBASE_INIT_ERROR) ||
        t('auth_err_firebase_unavail');
      return;
    }

    const result =
      GameState.authModal === 'signup'
        ? await FirebaseService.signUp(username, email, password, confirmPassword)
        : await FirebaseService.logIn(email, password);

    GameState.authLoading = false;

    if (!result.ok) {
      GameState.authError = result.error;
      return;
    }

    this.closeModal();
    GameState.screen = SCREENS.DASHBOARD;
    showToast(t('welcome_toast', { name: GameState.player.name }));
  },

  drawWelcomeBackground() {
    push();
    // Radial vignette matching Procreate Welcome reference
    const ctx = drawingContext;
    const grad = ctx.createRadialGradient(
      GameState.BASE_W / 2,
      GameState.BASE_H / 2,
      120,
      GameState.BASE_W / 2,
      GameState.BASE_H / 2,
      780
    );
    grad.addColorStop(0, '#FCE0E4');
    grad.addColorStop(0.65, '#F9C4CB');
    grad.addColorStop(1, '#F1A0AB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GameState.BASE_W, GameState.BASE_H);

    // Top tagline
    noStroke();
    fill('#A56F7A');
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(30);
    textAlign(CENTER, CENTER);
    const tagline =
      typeof I18N === 'undefined' || I18N.lang === 'en'
        ? 'Ready to operate your bubble tea store?'
        : t('welcome_tagline');
    text(tagline, GameState.BASE_W / 2, 48);

    // BobaLand script logo with offset drop shadow
    textFont('Dancing Script');
    textStyle(BOLD);
    textSize(250);
    textAlign(CENTER, CENTER);

    push();
    translate(GameState.BASE_W / 2, 290);
    rotate(-0.03);
    fill(THEME.logoShadow);
    text('BobaLand', -5, 7);
    fill(THEME.logoPink);
    text('BobaLand', 0, 0);
    pop();

    // Log In & Sign Up buttons
    drawPinkButton(this.btnLogin.x, this.btnLogin.y, this.btnLogin.w, this.btnLogin.h, t('welcome_login'), {
      fillColor: '#FDE9EC',
      hoverColor: '#FFF5F7',
      borderColor: '#CE9AA4',
      borderWeight: 1.8,
      textColor: '#B57B87',
      textSizeVal: 32,
      radius: 2
    });

    drawPinkButton(this.btnSignup.x, this.btnSignup.y, this.btnSignup.w, this.btnSignup.h, t('welcome_signup'), {
      fillColor: '#FDE9EC',
      hoverColor: '#FFF5F7',
      borderColor: '#CE9AA4',
      borderWeight: 1.8,
      textColor: '#B57B87',
      textSizeVal: 32,
      radius: 2
    });

    // Small round globe language-selector button in top-right corner
    const vm = getVirtualMouse();
    const isEn = typeof I18N === 'undefined' || I18N.lang === 'en';
    const langCx = this.btnLang.x + this.btnLang.w / 2;
    const langCy = this.btnLang.y + this.btnLang.h / 2;
    const langHov = GameState.authModal === null && dist(vm.x, vm.y, langCx, langCy) <= this.btnLang.w / 2;
    if (langHov) cursor(HAND);

    push();
    fill(this.langDropdownOpen || langHov ? '#FFF5F7' : '#FDE9EC');
    stroke(this.langDropdownOpen ? '#8C5B65' : '#CE9AA4');
    strokeWeight(this.langDropdownOpen ? 1.8 : 1.5);
    ellipse(langCx, langCy, this.btnLang.w, this.btnLang.h);

    // Minimal globe icon
    noFill();
    stroke('#9A636E');
    strokeWeight(1.5);
    ellipse(langCx, langCy, 18, 18);
    ellipse(langCx, langCy, 8, 18);
    line(langCx - 9, langCy, langCx + 9, langCy);
    pop();

    if (this.langDropdownOpen && GameState.authModal === null) {
      const dd = this.getLangDropdownRect();
      const opt1 = { x: dd.x + 6, y: dd.y + 6, w: dd.w - 12, h: 30 };
      const opt2 = { x: dd.x + 6, y: dd.y + 40, w: dd.w - 12, h: 30 };
      const hov1 = isPointInRect(vm.x, vm.y, opt1.x, opt1.y, opt1.w, opt1.h);
      const hov2 = isPointInRect(vm.x, vm.y, opt2.x, opt2.y, opt2.w, opt2.h);
      if (hov1 || hov2) cursor(HAND);

      push();
      drawingContext.shadowColor = 'rgba(130, 80, 92, 0.14)';
      drawingContext.shadowBlur = 10;
      drawingContext.shadowOffsetY = 4;
      fill('#FFF7F9');
      stroke('#CE9AA4');
      strokeWeight(1.5);
      rect(dd.x, dd.y, dd.w, dd.h, 10);
      pop();

      const drawOpt = (r, label, selected, hovered) => {
        push();
        noStroke();
        if (selected) {
          fill('#F7DCE2');
          rect(r.x, r.y, r.w, r.h, 7);
        } else if (hovered) {
          fill('#FDECEF');
          rect(r.x, r.y, r.w, r.h, 7);
        }
        fill(selected ? '#734B4F' : '#A6727E');
        textFont('Quicksand');
        textStyle(selected ? BOLD : NORMAL);
        textSize(13);
        textAlign(LEFT, CENTER);
        text(label, r.x + 10, r.y + r.h / 2);
        if (selected) {
          textAlign(RIGHT, CENTER);
          text('✓', r.x + r.w - 10, r.y + r.h / 2);
        }
        pop();
      };

      drawOpt(opt1, 'English', isEn, hov1);
      drawOpt(opt2, '简体中文', !isEn, hov2);
    }
    pop();
  },

  draw() {
    this.syncInputsPosition();

    if (GameState.authModal !== null) {
      // Blurred Welcome screen behind the modal (matching reference 3)
      push();
      drawingContext.filter = 'blur(8px)';
      this.drawWelcomeBackground();
      drawingContext.filter = 'none';
      pop();

      // Subtle soft pink overlay
      push();
      noStroke();
      fill(251, 198, 204, 45);
      rect(0, 0, GameState.BASE_W, GameState.BASE_H);

      // Centered modal box
      const m = this.getModalRect();
      const closeBtn = this.getCloseRect();
      const submitBtn = this.getSubmitRect();
      fill('#FCE7EA');
      stroke('#BE8A95');
      strokeWeight(2);
      rect(m.x, m.y, m.w, m.h, 2);

      // Close '×' button
      const vm = getVirtualMouse();
      const closeHover = isPointInRect(vm.x, vm.y, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h);
      if (closeHover) cursor(HAND);
      noStroke();
      fill(closeHover ? THEME.textBrown : THEME.textMauve);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(22);
      textAlign(CENTER, CENTER);
      text('×', closeBtn.x + closeBtn.w / 2, closeBtn.y + closeBtn.h / 2);

      // Labels
      fill('#B27885');
      textAlign(LEFT, TOP);
      if (GameState.authModal === 'signup') {
        textSize(21);
        text(t('auth_username'), m.x + 30, m.y + 32);
        text(t('auth_email'), m.x + 30, m.y + 128);
        text(t('auth_password'), m.x + 30, m.y + 224);
        text(t('auth_confirm_password'), m.x + 30, m.y + 320);
      } else {
        textSize(25);
        text(t('auth_email'), m.x + 30, m.y + 44);
        text(t('auth_password'), m.x + 30, m.y + 190);
      }

      // Error message if any
      if (GameState.authError) {
        fill('#D64564');
        textSize(15);
        textAlign(CENTER, CENTER);
        text(GameState.authError, m.x + m.w / 2, submitBtn.y - 26);
      }

      // Confirm button
      const submitLabel = GameState.authLoading
        ? t('auth_connecting')
        : GameState.authModal === 'login'
        ? t('welcome_login')
        : t('welcome_signup');
      drawPinkButton(submitBtn.x, submitBtn.y, submitBtn.w, submitBtn.h, submitLabel, {
        fillColor: '#FDECEF',
        hoverColor: '#FFF7F9',
        borderColor: '#BE8A95',
        borderWeight: 1.5,
        textColor: '#A66C79',
        textSizeVal: 22,
        radius: 3
      });
      pop();
    } else {
      this.drawWelcomeBackground();
    }
  },

  handleMousePressed(vx, vy) {
    if (GameState.authModal !== null) {
      const m = this.getModalRect();
      const closeBtn = this.getCloseRect();
      const submitBtn = this.getSubmitRect();
      if (isPointInRect(vx, vy, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h)) {
        MusicPlayer.playClick();
        this.closeModal();
        return;
      }
      if (isPointInRect(vx, vy, submitBtn.x, submitBtn.y, submitBtn.w, submitBtn.h)) {
        MusicPlayer.playClick();
        this.submitAuth();
        return;
      }
      if (!isPointInRect(vx, vy, m.x, m.y, m.w, m.h)) {
        this.closeModal();
      }
      return;
    }

    const langCx = this.btnLang.x + this.btnLang.w / 2;
    const langCy = this.btnLang.y + this.btnLang.h / 2;
    if (dist(vx, vy, langCx, langCy) <= this.btnLang.w / 2) {
      MusicPlayer.playClick();
      this.langDropdownOpen = !this.langDropdownOpen;
      return;
    }

    if (this.langDropdownOpen) {
      const dd = this.getLangDropdownRect();
      const opt1 = { x: dd.x + 6, y: dd.y + 6, w: dd.w - 12, h: 30 };
      const opt2 = { x: dd.x + 6, y: dd.y + 40, w: dd.w - 12, h: 30 };
      const curLang = typeof I18N !== 'undefined' ? I18N.lang : 'en';
      if (isPointInRect(vx, vy, opt1.x, opt1.y, opt1.w, opt1.h)) {
        MusicPlayer.playClick();
        if (curLang !== 'en') I18N.setLanguage('en');
        this.langDropdownOpen = false;
        return;
      }
      if (isPointInRect(vx, vy, opt2.x, opt2.y, opt2.w, opt2.h)) {
        MusicPlayer.playClick();
        if (curLang !== 'zh') I18N.setLanguage('zh');
        this.langDropdownOpen = false;
        return;
      }
      this.langDropdownOpen = false;
      return;
    }

    if (isPointInRect(vx, vy, this.btnLogin.x, this.btnLogin.y, this.btnLogin.w, this.btnLogin.h)) {
      MusicPlayer.playClick();
      this.langDropdownOpen = false;
      this.openModal('login');
    } else if (isPointInRect(vx, vy, this.btnSignup.x, this.btnSignup.y, this.btnSignup.w, this.btnSignup.h)) {
      MusicPlayer.playClick();
      this.langDropdownOpen = false;
      this.openModal('signup');
    }
  }
};
