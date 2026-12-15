// =====================================================================
//  GameUI - the front end of The Last Clue (web port of gui/GameUI.cpp,
//  gui/Widgets.cpp, gui/Typewriter.hpp)
//
//  Model  : GameManager + Case + Evidence + ...   (model.js, no drawing)
//  View   : this file + screens.js                (state, input, layout, drawing)
//
//  The class keeps the structure of the SFML original: one list of
//  buttons is rebuilt every frame, and BOTH the input code and the
//  drawing code read that same list.  Two layouts exist:
//    - landscape: the original 1280x720 layout, unchanged
//    - portrait : a 480..720 wide re-flow of the same screens for phones
// =====================================================================
(function (g) {
  'use strict';
  const TLC = g.TLC;
  const { Col, withAlpha, TRANSPARENT, theme, STYLE, draw } = TLC;

  // button ids (same numbers as the C++ file) + a few web-only ones
  const kNewCase = 1, kContinue = 2, kQuit = 3, kSave = 4;
  const kTab = 10, kSuspectCard = 20, kEvidenceCard = 30, kVerdictOption = 40;
  const kSubmit = 50, kAdvance = 51, kBackToFiles = 52, kResultNew = 53, kResultBack = 54;
  const kPrevSuspect = 55, kNextSuspect = 56, kResultQuit = 57, kPlayAgain = 58;

  const kTabNames = ['CASE FILE', 'SUSPECTS', 'WITNESSES', 'INTERROGATE', 'EVIDENCE', 'VERDICT'];
  const kTabScreens = ['case', 'suspects', 'witnesses', 'interrogation', 'evidence', 'verdict'];

  const SAVE_FILE = 'save.txt';

  const upper = (s) => s.toUpperCase();
  const rectContains = (r, x, y) => x >= r.left && x < r.left + r.width && y >= r.top && y < r.top + r.height;
  const R = (left, top, width, height) => ({ left, top, width, height });

  // Typewriter: reveals a line one character at a time (same maths as Typewriter.hpp)
  class Typewriter {
    constructor() { this.charsPerSecond = 55; this.elapsed = 0; this.total = 0; }
    start(text, speed) {
      this.total = text.length;
      this.charsPerSecond = (speed === undefined ? 55 : speed) > 1 ? (speed === undefined ? 55 : speed) : 1;
      this.elapsed = 0;
    }
    update(dt) { this.elapsed += dt; }
    skip() { this.elapsed = 1e6; }
    visible() {
      const shown = this.elapsed * this.charsPerSecond;
      if (shown >= this.total) return this.total;
      if (shown <= 0) return 0;
      return Math.floor(shown);
    }
    done() { return this.visible() >= this.total; }
    empty() { return this.total === 0; }
  }

  class GameUI {
    constructor(opts) {
      this.makeCanvas = opts.makeCanvas;
      this.onQuit = opts.onQuit || null;

      this.W = 1280; this.H = 720; this.portrait = false;
      this.backdrop = null; this.backdropKey = '';
      this.backdropScale = 1;

      this.game = null;
      this.stage = 1;
      this.interrogatedFlags = [];
      this.seen = [];

      this.screen = 'title';
      this.buttons = [];
      this.focus = 0;
      this.hoverIndex = -1;
      this.mouse = { x: -100, y: -100 };
      this.trackMouse = true;

      this.suspectIndex = 0;
      this.dialogue = [];
      this.dialogueIndex = 0;
      this.type = new Typewriter();

      this.evidenceIndex = 0;
      this.lab = [];
      this.labIndex = 0;
      this.labType = new Typewriter();

      this.verdictIndex = -1;
      this.resultSuspect = -1;
      this.resultCorrect = false;

      this.toastText = '';
      this.toastTimer = 0;
      this.time = 0;
      this.dirty = true;

      this.newCase();
      this.setView(1280, 720, 1);
    }

    // ------------------------------------------------------------------
    //  viewport -> layout
    // ------------------------------------------------------------------
    //  vw, vh = size of the window in CSS pixels; dpr = device pixel ratio
    setView(vw, vh, dpr) {
      this.dirty = true;
      const portrait = vw < vh;
      let W = 1280, H = 720;
      if (portrait) {
        const aspect = vh / vw;
        W = 480; H = W * aspect;
        if (H < 920) { H = 920; W = Math.min(720, 920 / aspect); }
        H = Math.min(H, 1240);
        W = Math.round(W); H = Math.round(H);
      }
      this.portrait = portrait;
      this.W = W; this.H = H;
      this.viewScale = Math.min(vw / W, vh / H);
      this.backdropScale = Math.max(1, Math.min(2, Math.round(this.viewScale * (dpr || 1) * 2) / 2));
      const G = portrait
        ? { HEADER_H: 82, TAB_H: 76, FOOTER_H: 44, MARGIN: 16 }
        : { HEADER_H: 68, TAB_H: 46, FOOTER_H: 40, MARGIN: 40 };
      G.TOP = G.HEADER_H + G.TAB_H;
      G.BOTTOM = H - G.FOOTER_H;
      this.G = G;
      this.buildPortraitGeometry();
    }

    getBackdrop() {
      const key = this.W + 'x' + this.H + '@' + this.backdropScale;
      if (this.backdropKey !== key) {
        this.backdrop = draw.buildBackdrop(this.makeCanvas, this.W, this.H, this.backdropScale);
        this.backdropKey = key;
      }
      return this.backdrop;
    }

    // ------------------------------------------------------------------
    //  adapters over the model (same as the C++ ones)
    // ------------------------------------------------------------------
    newCase() {
      this.game = new TLC.GameManager();
      this.stage = 1;
      this.interrogatedFlags = new Array(this.suspectCount()).fill(false);
      this.seen = new Array(this.evidenceCount()).fill(false);
      this.dialogue = [];
      this.lab = [];
      this.suspectIndex = 0;
      this.evidenceIndex = 0;
      this.verdictIndex = -1;
    }
    suspectCount() { return this.game.getCase().getSuspects().length; }
    suspectAt(i) { return this.game.getCase().getSuspects()[i]; }
    witnessCount() { return this.game.getCase().getWitnesses().length; }
    witnessAt(i) { return this.game.getCase().getWitnesses()[i]; }
    evidenceCount() { return this.game.getCase().getEvidence().length; }
    evidenceAt(i) { return this.game.getCase().getEvidence()[i]; }
    interrogated(i) { return i >= 0 && i < this.interrogatedFlags.length && this.interrogatedFlags[i]; }
    analysed(i) { return i >= 0 && i < this.seen.length && this.seen[i]; }
    analysedCount() { return this.seen.filter(Boolean).length; }
    interrogatedCount() { return this.interrogatedFlags.filter(Boolean).length; }
    // GameManager.analyzeEvidence() runs the polymorphic analyze() of every item
    analysisOf(i) {
      const results = this.game.analyzeEvidence();
      return i >= 0 && i < results.length ? results[i] : '';
    }
    saveExists() { return TLC.storage.has(SAVE_FILE); }

    toast(message) { this.toastText = message; this.toastTimer = 3.2; }

    // ------------------------------------------------------------------
    //  screen changes and game actions
    // ------------------------------------------------------------------
    goTo(screen) { this.screen = screen; this.focus = 0; }

    startInterrogation(index) {
      if (index < 0 || index >= this.suspectCount()) return;
      this.suspectIndex = index;
      const suspect = this.suspectAt(index);
      this.game.interrogateSuspect(index);              // keeps the interrogation record, like the C++ UI
      const already = this.interrogated(index);
      this.interrogatedFlags[index] = true;

      const adam = this.game.getDetective().getName();
      this.dialogue = [
        { speaker: 'NARRATION', text: adam + ' sits down opposite ' + suspect.getName() + ', ' + suspect.getOccupation() + '.', system: true },
        { speaker: adam, text: 'Where were you when the diamond disappeared?', system: false },
        { speaker: 'Alibi on record', text: suspect.getAlibi(), system: false },
        { speaker: adam, text: 'Why would anyone say you wanted that diamond?', system: false },
        { speaker: 'Motive on record', text: suspect.getMotive(), system: false },
        { speaker: 'NARRATION',
          text: already ? 'This statement is already in the interrogation file.'
                        : 'Statement recorded: ' + suspect.getName() + '.',
          system: true },
      ];
      if (!already) ++this.stage;
      this.dialogueIndex = 0;
      this.type.start(this.dialogue[0].text, 60);
    }

    advanceDialogue() {
      if (this.dialogue.length === 0) { this.startInterrogation(this.suspectIndex); return; }
      if (!this.type.done()) { this.type.skip(); return; }
      if (this.dialogueIndex + 1 < this.dialogue.length) {
        ++this.dialogueIndex;
        this.type.start(this.dialogue[this.dialogueIndex].text, 60);
      }
    }

    startAnalysis(index) {
      if (index < 0 || index >= this.evidenceCount()) return;
      this.evidenceIndex = index;
      const clue = this.evidenceAt(index);
      const already = this.analysed(index);
      this.seen[index] = true;
      if (!already) ++this.stage;

      this.lab = [
        { speaker: 'EVIDENCE LAB', text: clue.getDescription(), system: true },
        { speaker: clue.getType(), text: 'Running the ' + clue.getType() + ' through the lab...', system: false },
        { speaker: clue.getType(), text: this.analysisOf(index), system: false },
        { speaker: 'EVIDENCE LAB', text: already ? 'Already logged in this case file.' : 'Logged as analysed.', system: true },
      ];
      this.labIndex = 0;
      this.labType.start(this.lab[0].text, 70);
    }

    advanceLab() {
      if (this.lab.length === 0) return;
      if (!this.labType.done()) { this.labType.skip(); return; }
      if (this.labIndex + 1 < this.lab.length) {
        ++this.labIndex;
        this.labType.start(this.lab[this.labIndex].text, 70);
      }
    }

    activate(id, value) {
      switch (id) {
        case kNewCase:
        case kResultNew:
          this.newCase();
          this.goTo('case');
          this.toast('New case opened.');
          break;
        case kContinue: {
          const stage = this.game.loadGame(SAVE_FILE);
          if (stage !== null) {
            this.stage = stage;
            this.dialogue = [];
            this.lab = [];
            this.goTo('case');
            this.toast('Save loaded: score ' + this.game.getScore());
          } else {
            this.toast('The save file could not be read.');
          }
          break;
        }
        case kQuit:
        case kResultQuit:
          this.goTo('goodbye');
          if (this.onQuit) this.onQuit();
          break;
        case kPlayAgain:
          this.goTo('title');
          break;
        case kSave:
          if (this.game.saveGame(this.stage, SAVE_FILE)) {
            this.toast('Saved in this browser   (score ' + this.game.getScore() + ')');
          } else {
            this.toast('Could not write the save file.');
          }
          break;
        case kTab:
          if (value >= 0 && value < 6) this.goTo(kTabScreens[value]);
          break;
        case kSuspectCard:
          this.startInterrogation(value);
          this.goTo('interrogation');
          break;
        case kEvidenceCard:
          this.startAnalysis(value);
          break;
        case kVerdictOption:
          this.verdictIndex = value;
          break;
        case kSubmit:
          if (this.verdictIndex < 0) { this.toast('Name a suspect first.'); break; }
          if (this.game.isGameFinished()) { this.toast('This case is already closed.'); break; }
          this.resultCorrect = this.game.submitVerdict(this.verdictIndex);
          this.resultSuspect = this.verdictIndex;
          this.verdictIndex = -1;
          this.goTo('result');
          break;
        case kAdvance:
          // the same button advances the interview or the lab report
          if (this.screen === 'evidence') this.advanceLab(); else this.advanceDialogue();
          break;
        case kBackToFiles:
          this.goTo('case');
          break;
        case kPrevSuspect:
          this.startInterrogation((this.suspectIndex + this.suspectCount() - 1) % this.suspectCount());
          break;
        case kNextSuspect:
          this.startInterrogation((this.suspectIndex + 1) % this.suspectCount());
          break;
        case kResultBack:
          this.goTo('case');
          break;
        default:
          break;
      }
    }

    // ------------------------------------------------------------------
    //  input  (coordinates are LOGICAL: 1280x720 in landscape)
    // ------------------------------------------------------------------
    hitTest(x, y) {
      for (let i = this.buttons.length - 1; i >= 0; --i) {
        const b = this.buttons[i];
        if (!b.enabled) continue;
        if (rectContains(b.rect, x, y)) return i;
      }
      return -1;
    }

    pointerMove(x, y) {
      if (this.mouse.x !== x || this.mouse.y !== y) this.dirty = true;
      this.mouse = { x, y };
    }
    pointerLeave() { this.mouse = { x: -100, y: -100 }; this.dirty = true; }

    // returns true when the press did something
    pointerDown(x, y) {
      this.dirty = true;
      this.mouse = { x, y };
      // the buttons are rebuilt every frame; make sure they match the current state
      this.buttons = [];
      this.buildLayout();
      const index = this.hitTest(x, y);
      if (index >= 0) {
        this.focus = index;
        const b = this.buttons[index];
        this.activate(b.id, b.value);
        return true;
      }
      if (this.screen === 'interrogation') { this.advanceDialogue(); return true; }
      if (this.screen === 'evidence') { this.advanceLab(); return true; }
      return false;
    }

    moveFocus(delta) {
      if (this.buttons.length === 0) return;
      const count = this.buttons.length;
      let index = this.focus;
      for (let step = 0; step < count; ++step) {
        index = (index + delta + count) % count;
        if (this.buttons[index].enabled) { this.focus = index; return; }
      }
    }

    activateFocused() {
      if (this.focus < 0 || this.focus >= this.buttons.length) return;
      const b = this.buttons[this.focus];
      if (!b.enabled) return;
      this.activate(b.id, b.value);
    }

    currentTab() { return kTabScreens.indexOf(this.screen); }

    // key = KeyboardEvent.code.  Returns true if the key was used (so the page can preventDefault)
    keyDown(code) {
      this.dirty = true;
      this.buttons = [];
      this.buildLayout();
      const tab = this.currentTab();
      const digit = /^(Digit|Numpad)([1-6])$/.exec(code);
      if (digit) {
        if (tab >= 0) this.goTo(kTabScreens[parseInt(digit[2], 10) - 1]);
        return tab >= 0;
      }
      switch (code) {
        case 'Escape':
          if (this.screen === 'title') this.activate(kQuit, -1);
          else if (this.screen === 'goodbye') this.goTo('title');
          else this.goTo('case');
          return true;
        case 'Enter':
        case 'NumpadEnter':
          this.activateFocused();
          return true;
        case 'Space':
          if (this.screen === 'interrogation') this.advanceDialogue();
          else if (this.screen === 'evidence') this.advanceLab();
          else this.activateFocused();
          return true;
        case 'ArrowUp':
        case 'ArrowLeft':
          this.moveFocus(-1);
          return true;
        case 'ArrowDown':
        case 'ArrowRight':
          this.moveFocus(1);
          return true;
        case 'Tab':
          if (tab >= 0) this.goTo(kTabScreens[(tab + 1) % 6]);
          return true;
        case 'KeyS':
          if (this.screen !== 'title' && this.screen !== 'goodbye') this.activate(kSave, -1);
          return true;
        default:
          return false;
      }
    }

    update(dt) {
      this.time += dt;
      const animating = !this.type.done() || !this.labType.done() || this.toastTimer > 0;
      if (this.toastTimer > 0) this.toastTimer -= dt;
      this.type.update(dt);
      this.labType.update(dt);
      // redraw while something animates (typewriter, toast) and one more time when it stops
      if (animating) this.dirty = true;
    }

    // true when the picture is out of date (the page calls this once per frame)
    needsRedraw() {
      const d = this.dirty;
      this.dirty = false;
      return d;
    }

    // ------------------------------------------------------------------
    //  portrait geometry: ONE place that says where everything sits, so the
    //  layout (buttons) and the drawing can never disagree
    // ------------------------------------------------------------------
    buildPortraitGeometry() {
      if (!this.portrait) { this.P = null; return; }
      const W = this.W, H = this.H, G = this.G;
      const m = G.MARGIN, cw = W - 2 * m, CT = G.TOP, CB = G.BOTTOM;
      const P = { m, cw, CT, CB };

      // tabs: 3 x 2 grid
      const tw = cw / 3;
      P.tabs = [];
      for (let i = 0; i < 6; i++) {
        P.tabs.push(R(m + (i % 3) * tw, G.HEADER_H + Math.floor(i / 3) * 38, tw, 38));
      }

      // title
      P.titleButtons = [R(24, H - 250, W - 48, 56), R(24, H - 182, W - 48, 56), R(24, H - 114, W - 48, 44)];

      // suspects
      P.suspectCards = [];
      for (let i = 0; i < 3; i++) P.suspectCards.push(R(m, CT + 66 + i * 208, cw, 198));

      // witnesses
      P.witnessCards = [];
      for (let i = 0; i < 2; i++) P.witnessCards.push(R(m, CT + 66 + i * 262, cw, 250));

      // interrogation
      P.infoCard = R(m, CT + 10, cw, 124);
      const tBottom = CB - 176;
      P.transcript = R(m, CT + 144, cw, tBottom - (CT + 144));
      const chipW = (cw - 16) / 3;
      P.chips = [];
      for (let i = 0; i < 3; i++) P.chips.push(R(m + i * (chipW + 8), tBottom + 10, chipW, 44));
      P.next = R(m, tBottom + 64, cw, 52);
      P.back = R(m, tBottom + 124, cw, 44);

      // evidence
      P.evCards = [];
      for (let i = 0; i < 3; i++) P.evCards.push(R(m, CT + 54 + i * 102, cw, 94));
      const labTop = CT + 54 + 3 * 102 + 8;
      P.lab = R(m, labTop, cw, CB - 8 - labTop);
      P.labNext = R(m + 20, P.lab.top + P.lab.height - 52, cw - 40, 40);

      // verdict
      P.options = [];
      for (let i = 0; i < 3; i++) P.options.push(R(m, CT + 102 + i * 98, cw, 90));
      P.submit = R(m, CT + 102 + 3 * 98 + 6, cw, 52);
      P.vback = R(m + (cw - 240) / 2, P.submit.top + 60, 240, 36);
      const fTop = P.vback.top + 44;
      P.findings = R(m, fTop, cw, CB - 8 - fTop);

      // result
      const ph = 560;
      P.resultPanel = R(m, Math.max(30, Math.round((H - ph) / 2)), cw, ph);
      P.resultButtons = [
        R(m + 24, P.resultPanel.top + ph - 190, cw - 48, 52),
        R(m + 24, P.resultPanel.top + ph - 128, cw - 48, 52),
        R(m + 24, P.resultPanel.top + ph - 66, cw - 48, 44),
      ];
      this.P = P;
    }

    // ------------------------------------------------------------------
    //  layouts (rects for the buttons of every screen)
    // ------------------------------------------------------------------
    buildLayout() {
      const s = this.screen;
      if (s === 'title') this.layoutTitle();
      else if (s === 'goodbye') this.layoutGoodbye();
      else if (s === 'result') this.layoutResult();
      else {
        this.layoutTabs();
        if (s === 'suspects') this.layoutSuspects();
        else if (s === 'witnesses') this.layoutWitnesses();
        else if (s === 'interrogation') this.layoutInterrogation();
        else if (s === 'evidence') this.layoutEvidence();
        else if (s === 'verdict') this.layoutVerdict();
        // 'case' and 'witnesses' add no buttons of their own
        this.layoutSave();
      }
    }

    pushButton(props) {
      this.buttons.push(Object.assign({
        id: 0, value: -1, rect: R(0, 0, 0, 0), label: '', sub: '', style: 'primary',
        enabled: true, selected: false, active: false,
      }, props));
    }

    layoutTabs() {
      if (this.portrait) {
        for (let i = 0; i < 6; i++) {
          this.pushButton({ id: kTab, value: i, style: 'tab', label: kTabNames[i],
                            rect: this.P.tabs[i], active: kTabScreens[i] === this.screen });
        }
        return;
      }
      const width = (this.W - 2 * this.G.MARGIN) / 6;
      for (let i = 0; i < 6; i++) {
        this.pushButton({ id: kTab, value: i, style: 'tab', label: kTabNames[i],
                          rect: R(this.G.MARGIN + width * i, this.G.HEADER_H, width, this.G.TAB_H),
                          active: kTabScreens[i] === this.screen });
      }
    }

    // web-only: a SAVE button, because phones and mouse users have no "S" key
    layoutSave() {
      const G = this.G;
      if (this.portrait) {
        this.pushButton({ id: kSave, style: 'ghost', label: 'SAVE',
                          rect: R(this.W - G.MARGIN - 100, this.H - G.FOOTER_H + 5, 100, 34) });
      } else {
        this.pushButton({ id: kSave, style: 'ghost', label: 'SAVE',
                          rect: R(this.W - G.MARGIN - 170 - 84, this.H - G.FOOTER_H + 4, 84, 32) });
      }
    }

    layoutTitle() {
      if (this.portrait) {
        const t = this.P.titleButtons;
        this.pushButton({ id: kNewCase, style: 'primary', label: 'NEW CASE', rect: t[0] });
        this.pushButton({ id: kContinue, style: 'secondary', label: 'CONTINUE', rect: t[1], enabled: this.saveExists() });
        this.pushButton({ id: kQuit, style: 'ghost', label: 'QUIT', rect: t[2] });
        return;
      }
      this.pushButton({ id: kNewCase, style: 'primary', label: 'NEW CASE', rect: R(90, 430, 280, 56) });
      this.pushButton({ id: kContinue, style: 'secondary', label: 'CONTINUE', rect: R(90, 500, 280, 56), enabled: this.saveExists() });
      this.pushButton({ id: kQuit, style: 'ghost', label: 'QUIT', rect: R(90, 572, 280, 44) });
    }

    layoutGoodbye() {
      const cx = this.W / 2;
      this.pushButton({ id: kPlayAgain, style: 'primary', label: 'BACK TO THE TITLE',
                        rect: R(cx - 150, this.portrait ? this.H / 2 + 60 : 400, 300, 56) });
    }

    layoutSuspects() {
      for (let i = 0; i < this.suspectCount(); i++) {
        const rect = this.portrait ? this.P.suspectCards[i] : R(40 + i * 408, 166, 384, 496);
        this.pushButton({ id: kSuspectCard, value: i, style: 'card', rect, selected: i === this.suspectIndex });
      }
    }

    // the witness cards are hover-only cards (id 0), exactly like the C++ version
    layoutWitnesses() {
      for (let i = 0; i < this.witnessCount(); i++) {
        const rect = this.portrait ? this.P.witnessCards[i] : R(40 + i * 612, 170, 588, 366);
        this.pushButton({ id: 0, value: i, style: 'card', rect });
      }
    }

    layoutInterrogation() {
      const P = this.P;
      for (let i = 0; i < 3; i++) {
        this.pushButton({ id: kSuspectCard, value: i, style: 'chip', label: this.suspectAt(i).getName(),
                          rect: this.portrait ? P.chips[i] : R(444 + i * 266, 498, 252, 46),
                          selected: i === this.suspectIndex });
      }
      let label;
      if (this.dialogue.length === 0) label = 'START THE INTERVIEW';
      else label = this.type.done() ? 'NEXT LINE' : 'SHOW THE WHOLE LINE';
      this.pushButton({ id: kAdvance, style: 'primary', label, rect: this.portrait ? P.next : R(444, 566, 300, 54) });
      this.pushButton({ id: kBackToFiles, style: 'secondary', label: 'BACK TO THE CASE FILE',
                        rect: this.portrait ? P.back : R(764, 566, 280, 54) });
    }

    layoutEvidence() {
      for (let i = 0; i < this.evidenceCount(); i++) {
        const rect = this.portrait ? this.P.evCards[i] : R(40 + i * 408, 166, 384, 214);
        this.pushButton({ id: kEvidenceCard, value: i, style: 'card', rect,
                          selected: i === this.evidenceIndex && this.lab.length > 0 });
      }
      if (this.lab.length > 0) {
        this.pushButton({ id: kAdvance, style: 'secondary',
                          label: this.labType.done() ? 'NEXT LINE' : 'SHOW THE WHOLE LINE',
                          rect: this.portrait ? this.P.labNext : R(1030, 562, 186, 38) });
      }
    }

    layoutVerdict() {
      for (let i = 0; i < this.suspectCount(); i++) {
        const rect = this.portrait ? this.P.options[i] : R(40 + i * 408, 196, 384, 140);
        this.pushButton({ id: kVerdictOption, value: i, style: 'card', rect, selected: i === this.verdictIndex });
      }
      this.pushButton({ id: kSubmit, style: 'primary', label: 'SUBMIT VERDICT',
                        rect: this.portrait ? this.P.submit : R(440, 386, 400, 56),
                        enabled: this.verdictIndex >= 0 });
      this.pushButton({ id: kBackToFiles, style: 'ghost', label: 'BACK TO THE CASE FILE',
                        rect: this.portrait ? this.P.vback : R(520, 452, 240, 36) });
    }

    layoutResult() {
      if (this.portrait) {
        const b = this.P.resultButtons;
        this.pushButton({ id: kResultNew, style: 'primary', label: 'NEW CASE', rect: b[0] });
        this.pushButton({ id: kResultBack, style: 'secondary', label: 'REVIEW THE FILE', rect: b[1] });
        this.pushButton({ id: kResultQuit, style: 'ghost', label: 'QUIT', rect: b[2] });
        return;
      }
      this.pushButton({ id: kResultNew, style: 'primary', label: 'NEW CASE', rect: R(280, 508, 220, 54) });
      this.pushButton({ id: kResultBack, style: 'secondary', label: 'REVIEW THE FILE', rect: R(520, 508, 300, 54) });
      this.pushButton({ id: kResultQuit, style: 'ghost', label: 'QUIT', rect: R(840, 508, 160, 54) });
    }

    // ------------------------------------------------------------------
    //  widgets: one button type, drawn in six styles (Widgets.cpp)
    // ------------------------------------------------------------------
    drawButton(ctx, b, hovered, focused) {
      const r = b.rect;
      const cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.5;
      const grow = (d) => R(r.left - d, r.top - d, r.width + 2 * d, r.height + 2 * d);
      switch (b.style) {
        case 'primary': {
          let fill = b.enabled ? theme.gold : Col(58, 54, 40);
          if (b.enabled && hovered) fill = theme.goldLight;
          draw.roundedRect(ctx, r, 8, fill, TRANSPARENT, 0);
          if (focused && b.enabled) draw.roundedRect(ctx, grow(3), 10, TRANSPARENT, theme.goldLight, 1.5);
          draw.textCentered(ctx, 'bold', b.label, 16, b.enabled ? Col(24, 20, 8) : Col(120, 116, 100),
                            cx, cy, STYLE.Bold, 1.08);
          break;
        }
        case 'secondary': {
          const fill = hovered && b.enabled ? theme.panelAlt : theme.panel;
          draw.roundedRect(ctx, r, 8, fill, hovered && b.enabled ? theme.borderHi : theme.border, 1);
          if (focused && b.enabled) draw.roundedRect(ctx, grow(3), 10, TRANSPARENT, theme.goldDim, 1.5);
          draw.textCentered(ctx, 'bold', b.label, 15, b.enabled ? theme.text : theme.textMuted,
                            cx, cy, STYLE.Regular, 1.05);
          break;
        }
        case 'ghost': {
          if (hovered && b.enabled) draw.roundedRect(ctx, r, 8, Col(255, 255, 255, 10), TRANSPARENT, 0);
          if (focused && b.enabled) draw.roundedRect(ctx, r, 8, TRANSPARENT, theme.goldDim, 1.2);
          draw.textCentered(ctx, 'bold', b.label, 15, hovered && b.enabled ? theme.text : theme.textDim,
                            cx, cy, STYLE.Regular, 1.05);
          break;
        }
        case 'card': {
          const lit = hovered || b.selected;
          const fill = lit ? theme.panelAlt : theme.panel;
          draw.roundedRect(ctx, r, 12, fill,
                           b.selected ? theme.gold : (hovered ? theme.borderHi : theme.border),
                           b.selected ? 2 : 1);
          break;
        }
        case 'chip': {
          const fill = b.selected ? Col(201, 162, 39, 38) : theme.panelAlt;
          const edge = b.selected ? theme.gold : (hovered ? theme.borderHi : theme.border);
          draw.roundedRect(ctx, r, 20, fill, edge, 1);
          draw.textCentered(ctx, 'bold', b.label, 14, b.selected ? theme.goldLight : theme.textDim,
                            cx, cy, STYLE.Regular, 1.04);
          break;
        }
        case 'tab': {
          if (b.active) {
            draw.roundedRect(ctx, R(r.left, r.top + 6, r.width, r.height - 6), 8, Col(255, 255, 255, 8), TRANSPARENT, 0);
            draw.roundedRect(ctx, R(r.left + 18, r.top + r.height - 3, r.width - 36, 3), 2, theme.gold, TRANSPARENT, 0);
          } else if (hovered) {
            draw.roundedRect(ctx, R(r.left, r.top + 6, r.width, r.height - 6), 8, Col(255, 255, 255, 5), TRANSPARENT, 0);
          }
          const color = b.active ? theme.goldLight : (hovered ? theme.text : theme.textMuted);
          draw.textCentered(ctx, 'bold', b.label, this.portrait ? 12 : 13, color, cx, cy, STYLE.Bold, 1.12);
          break;
        }
        default: break;
      }
    }

    // ------------------------------------------------------------------
    //  frame
    // ------------------------------------------------------------------
    drawAll(ctx) {
      this.buttons = [];
      this.buildLayout();

      this.hoverIndex = this.trackMouse ? this.hitTest(this.mouse.x, this.mouse.y) : -1;
      if (this.focus >= this.buttons.length) this.focus = 0;

      const W = this.W, H = this.H;
      ctx.fillStyle = theme.bgTop.css;
      ctx.fillRect(0, 0, W, H);

      // 0. the backdrop of the room, before anything else
      if (this.screen !== 'title' && this.screen !== 'result') {
        this.drawBackdropLayer(ctx, this.screen === 'interrogation' ? Col(6, 9, 14, 150) : Col(6, 9, 14, 96));
      }

      // 1. card backgrounds, because each screen draws its content on top of them
      this.buttons.forEach((b, i) => {
        if (b.style === 'card') this.drawButton(ctx, b, i === this.hoverIndex, i === this.focus);
      });

      // 2. the screen itself
      switch (this.screen) {
        case 'title': this.drawTitle(ctx); break;
        case 'case': this.drawCaseFile(ctx); break;
        case 'suspects': this.drawSuspects(ctx); break;
        case 'witnesses': this.drawWitnesses(ctx); break;
        case 'interrogation': this.drawInterrogation(ctx); break;
        case 'evidence': this.drawEvidence(ctx); break;
        case 'verdict': this.drawVerdict(ctx); break;
        case 'result': this.drawResult(ctx); break;
        case 'goodbye': this.drawGoodbye(ctx); break;
        default: break;
      }

      // 3. the buttons that sit on top of the content
      this.buttons.forEach((b, i) => {
        if (b.style !== 'card') this.drawButton(ctx, b, i === this.hoverIndex, i === this.focus);
      });

      // 4. card edges last, so a selected or hovered card stays visible over its text
      this.buttons.forEach((b, i) => {
        if (b.style !== 'card') return;
        const hovered = i === this.hoverIndex;
        const edge = b.selected ? theme.gold : (hovered ? theme.borderHi : null);
        if (!edge) return;
        draw.roundedRect(ctx, b.rect, 12, TRANSPARENT, edge, b.selected ? 2 : 1.5);
      });
    }

    drawBackdropLayer(ctx, tint) {
      ctx.drawImage(this.getBackdrop(), 0, 0, this.W, this.H);
      if (tint && tint.a > 0) {
        ctx.fillStyle = tint.css;
        ctx.fillRect(0, 0, this.W, this.H);
      }
    }
  }

  // a scrolling transcript, used by the interview room and the lab (same maths)
  GameUI.prototype.drawTranscript = function (ctx, lines, current, type, box, size, lineHeight, rowGap) {
    if (lines.length === 0) return;
    rowGap = rowGap === undefined ? 20 : rowGap;
    const rows = [], budget = [];
    for (let i = 0; i <= current && i < lines.length; i++) {
      rows.push(draw.wrap('serif', size, lines[i].text, box.width - 8));
      budget.push(i === current ? (type.done() ? lines[i].text.length : type.visible()) : lines[i].text.length);
    }
    const heights = rows.map((r) => r.length * lineHeight + rowGap);

    let total = 0, first = rows.length;
    for (let i = rows.length - 1; i >= 0; i--) {
      if (total + heights[i] > box.height + 0.5) break;
      total += heights[i];
      first = i;
    }

    let y = total <= box.height + 0.5 ? box.top : box.top + (box.height - total);
    const adam = this.game.getDetective().getName();
    for (let i = first; i < rows.length; i++) {
      const line = lines[i];
      const isAdam = line.speaker === adam;
      const speakerColor = line.system ? theme.textMuted : (isAdam ? theme.goldLight : theme.redLight);

      draw.text(ctx, 'bold', upper(line.speaker), 11, speakerColor, box.left, y, STYLE.Bold, 1.5);
      y += 17;

      let remaining = budget[i];
      for (const wrappedLine of rows[i]) {
        let shown = wrappedLine;
        if (shown.length > remaining) shown = shown.substring(0, remaining);
        remaining -= Math.min(remaining, wrappedLine.length);
        if (shown !== '') {
          draw.text(ctx, 'serif', shown, size, line.system ? theme.textDim : theme.text,
                    box.left, y, line.system ? STYLE.Italic : STYLE.Regular);
        }
        y += lineHeight;
      }
      y += rowGap - 17;
    }
  };

  TLC.GameUI = GameUI;
  TLC.ids = { kNewCase, kContinue, kQuit, kSave, kTab, kSuspectCard, kEvidenceCard, kVerdictOption,
              kSubmit, kAdvance, kBackToFiles, kResultNew, kResultBack, kResultQuit, kPlayAgain };
  TLC.helpers = { upper, R, rectContains };
})(typeof window !== 'undefined' ? window : globalThis);
