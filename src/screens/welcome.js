// Welcome Screen & Centered Login/Sign Up Popup (Procreate references 3 & 5)

const WelcomeScreen = {
  usernameInput: null,
  passwordInput: null,

  // Button & modal layout in virtual 1280x720 coordinates
  btnLogin: { x: 388, y: 550, w: 222, h: 68 },
  btnSignup: { x: 672, y: 550, w: 222, h: 68 },
  modal: { x: 405, y: 145, w: 470, h: 390 },
  btnSubmit: { x: 530, y: 465, w: 220, h: 46 },
  btnClose: { x: 842, y: 155, w: 24, h: 24 },

  initInputs() {
    if (this.usernameInput) return;

    const container = document.getElementById('game-container');

    this.usernameInput = document.createElement('input');
    this.usernameInput.type = 'text';
    this.usernameInput.maxLength = 16;
    this.usernameInput.placeholder = '';
    this.usernameInput.className = 'boba-input';
    this.usernameInput.style.display = 'none';

    this.passwordInput = document.createElement('input');
    this.passwordInput.type = 'password';
    this.passwordInput.maxLength = 24;
    this.passwordInput.placeholder = '';
    this.passwordInput.className = 'boba-input';
    this.passwordInput.style.display = 'none';

    const onEnter = (e) => {
      if (e.key === 'Enter') {
        this.submitAuth();
      }
    };
    this.usernameInput.addEventListener('keydown', onEnter);
    this.passwordInput.addEventListener('keydown', onEnter);

    container.appendChild(this.usernameInput);
    container.appendChild(this.passwordInput);
  },

  syncInputsPosition() {
    this.initInputs();
    const shouldShow = GameState.screen === SCREENS.WELCOME && GameState.authModal !== null;

    if (!shouldShow) {
      this.usernameInput.style.display = 'none';
      this.passwordInput.style.display = 'none';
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
      el.style.fontSize = `${Math.max(12, 18 * s)}px`;
    };

    placeInput(this.usernameInput, this.modal.x + 30, this.modal.y + 88, 376, 42);
    placeInput(this.passwordInput, this.modal.x + 30, this.modal.y + 236, 376, 42);
  },

  openModal(mode) {
    GameState.authModal = mode;
    GameState.authError = '';
    this.initInputs();
    this.usernameInput.value = '';
    this.passwordInput.value = '';
    this.syncInputsPosition();
    setTimeout(() => this.usernameInput.focus(), 30);
  },

  closeModal() {
    GameState.authModal = null;
    GameState.authError = '';
    this.syncInputsPosition();
  },

  submitAuth() {
    const username = (this.usernameInput?.value || '').trim();
    const password = (this.passwordInput?.value || '').trim();

    if (!username) {
      GameState.authError = 'Please enter a username!';
      return;
    }
    if (!password) {
      GameState.authError = 'Please enter a password!';
      return;
    }

    // Local account system (separate saved progress per username)
    const result =
      GameState.authModal === 'signup'
        ? signUpAccount(username, password)
        : logInAccount(username, password);

    if (!result.ok) {
      GameState.authError = result.error;
      return;
    }

    this.closeModal();
    GameState.screen = SCREENS.DASHBOARD;
    showToast(`Welcome to BobaLand, ${GameState.player.name}!`);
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
    text('Ready to operate your bubble tea store?', GameState.BASE_W / 2, 48);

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
    drawPinkButton(this.btnLogin.x, this.btnLogin.y, this.btnLogin.w, this.btnLogin.h, 'Log In', {
      fillColor: '#FDE9EC',
      hoverColor: '#FFF5F7',
      borderColor: '#CE9AA4',
      borderWeight: 1.8,
      textColor: '#B57B87',
      textSizeVal: 32,
      radius: 2
    });

    drawPinkButton(this.btnSignup.x, this.btnSignup.y, this.btnSignup.w, this.btnSignup.h, 'Sign Up', {
      fillColor: '#FDE9EC',
      hoverColor: '#FFF5F7',
      borderColor: '#CE9AA4',
      borderWeight: 1.8,
      textColor: '#B57B87',
      textSizeVal: 32,
      radius: 2
    });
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
      const m = this.modal;
      fill('#FCE7EA');
      stroke('#BE8A95');
      strokeWeight(2);
      rect(m.x, m.y, m.w, m.h, 2);

      // Close '×' button
      const vm = getVirtualMouse();
      const closeHover = isPointInRect(vm.x, vm.y, this.btnClose.x, this.btnClose.y, this.btnClose.w, this.btnClose.h);
      if (closeHover) cursor(HAND);
      noStroke();
      fill(closeHover ? THEME.textBrown : THEME.textMauve);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(22);
      textAlign(CENTER, CENTER);
      text('×', this.btnClose.x + this.btnClose.w / 2, this.btnClose.y + this.btnClose.h / 2);

      // Labels
      fill('#B27885');
      textAlign(LEFT, TOP);
      textSize(25);
      text('Enter your Username', m.x + 30, m.y + 44);
      text('Password', m.x + 30, m.y + 190);

      // Error message if any
      if (GameState.authError) {
        fill('#D64564');
        textSize(16);
        textAlign(CENTER, CENTER);
        text(GameState.authError, m.x + m.w / 2, m.y + 300);
      }

      // Confirm button
      const submitLabel = GameState.authModal === 'login' ? 'Log In' : 'Sign Up';
      drawPinkButton(this.btnSubmit.x, this.btnSubmit.y, this.btnSubmit.w, this.btnSubmit.h, submitLabel, {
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
      if (isPointInRect(vx, vy, this.btnClose.x, this.btnClose.y, this.btnClose.w, this.btnClose.h)) {
        this.closeModal();
        return;
      }
      if (isPointInRect(vx, vy, this.btnSubmit.x, this.btnSubmit.y, this.btnSubmit.w, this.btnSubmit.h)) {
        this.submitAuth();
        return;
      }
      if (!isPointInRect(vx, vy, this.modal.x, this.modal.y, this.modal.w, this.modal.h)) {
        this.closeModal();
      }
      return;
    }

    if (isPointInRect(vx, vy, this.btnLogin.x, this.btnLogin.y, this.btnLogin.w, this.btnLogin.h)) {
      this.openModal('login');
    } else if (isPointInRect(vx, vy, this.btnSignup.x, this.btnSignup.y, this.btnSignup.w, this.btnSignup.h)) {
      this.openModal('signup');
    }
  }
};
