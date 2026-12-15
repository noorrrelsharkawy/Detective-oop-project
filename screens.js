// =====================================================================
//  screens.js - every screen of The Last Clue
//  (web port of the draw*() functions in gui/GameUI.cpp)
//
//  Landscape drawing is a line-for-line port of the SFML code, with the
//  original coordinates.  The "...Portrait" methods are the phone layout:
//  the same content, re-flowed to a narrow column, using the rectangles
//  from GameUI.buildPortraitGeometry().
// =====================================================================
(function (g) {
  'use strict';
  const TLC = g.TLC;
  const { Col, withAlpha, TRANSPARENT, theme, STYLE, draw, GameUI } = TLC;
  const { upper, R } = TLC.helpers;
  const P_ = GameUI.prototype;

  const BODY = 'body', BOLD = 'bold', SERIF = 'serif', SERIF_B = 'serifBold';
  const BOLDF = STYLE.Bold, ITAL = STYLE.Italic, REG = STYLE.Regular;

  // ------------------------------------------------------------------
  //  chrome: header, tabs, footer
  // ------------------------------------------------------------------
  P_.chipRight = function (ctx, rightX, centerY, text, color) {
    const width = draw.lineWidth(BOLD, 12, text, BOLDF, 1.1) + 26;
    const rect = R(rightX - width, centerY - 13, width, 26);
    draw.roundedRect(ctx, rect, 13, Col(255, 255, 255, 9), Col(255, 255, 255, 18), 1);
    draw.textCentered(ctx, BOLD, text, 12, color, rect.left + width * 0.5, centerY, BOLDF, 1.1);
    return rightX - width - 10;
  };

  P_.sectionLabel = function (ctx, text, x, y) {
    draw.text(ctx, BOLD, upper(text), 12, theme.gold, x, y, BOLDF, 1.9);
  };

  P_.drawHeader = function (ctx) {
    const W = this.W, G = this.G;
    const interviews = 'INTERVIEWS ' + this.interrogatedCount() + '/' + this.suspectCount();
    const evidence = 'EVIDENCE ' + this.analysedCount() + '/' + this.evidenceCount();
    const score = 'SCORE ' + this.game.getScore();

    draw.rect(ctx, 0, 0, W, G.HEADER_H, Col(12, 16, 22, 238));
    draw.rect(ctx, 0, G.HEADER_H - 1, W, 1, Col(46, 58, 74, 200));

    if (this.portrait) {
      draw.text(ctx, SERIF_B, 'THE LAST CLUE', 19, theme.goldLight, G.MARGIN, 14, BOLDF, 1.22);
      this.chipRight(ctx, W - G.MARGIN, 24, score, theme.goldLight);
      let x = W - G.MARGIN;
      x = this.chipRight(ctx, x, 60, interviews, theme.textDim);
      this.chipRight(ctx, x, 60, evidence, theme.amber);
      return;
    }

    draw.text(ctx, SERIF_B, 'THE LAST CLUE', 21, theme.goldLight, G.MARGIN, 22, BOLDF, 1.22);
    const logoWidth = draw.lineWidth(SERIF_B, 21, 'THE LAST CLUE', BOLDF, 1.22);
    draw.rect(ctx, G.MARGIN + logoWidth + 18, 23, 1, 22, Col(70, 84, 104));
    const subtitle = 'CASE FILE   ' + upper(this.game.getCase().getCaseTitle());
    draw.text(ctx, BODY, subtitle, 13, theme.textMuted, G.MARGIN + logoWidth + 34, 28, REG, 1.1);

    let x = W - G.MARGIN;
    x = this.chipRight(ctx, x, 34, interviews, theme.textDim);
    x = this.chipRight(ctx, x, 34, evidence, theme.amber);
    this.chipRight(ctx, x, 34, score, theme.goldLight);
  };

  P_.drawTabs = function (ctx) {
    const G = this.G, W = this.W;
    draw.rect(ctx, 0, G.HEADER_H, W, G.TAB_H, Col(14, 19, 26, 210));
    draw.rect(ctx, 0, G.HEADER_H + G.TAB_H - 1, W, 1, Col(46, 58, 74, 220));
  };

  P_.drawFooter = function (ctx) {
    const G = this.G, W = this.W, H = this.H;
    const top = G.BOTTOM;
    draw.rect(ctx, 0, top, W, G.FOOTER_H, Col(12, 16, 22, 225));
    draw.rect(ctx, 0, top, W, 1, Col(46, 58, 74, 180));
    const status = this.saveExists() ? 'saved game found' : 'no saved game yet';

    if (this.portrait) {
      if (this.toastTimer > 0) {
        draw.text(ctx, BOLD, this.toastText, 12, theme.greenLight, G.MARGIN, top + 16, REG, 1.05);
      } else {
        draw.text(ctx, BODY, status, 12, theme.textMuted, G.MARGIN, top + 16, REG, 1.05);
      }
      return;
    }

    draw.text(ctx, BODY, '1-6  tabs      arrows  select      ENTER  open      ESC  back      S  save', 12,
              theme.textMuted, G.MARGIN, top + 12, REG, 1.05);
    if (this.toastTimer > 0) {
      draw.textRight(ctx, BOLD, this.toastText, 13, theme.greenLight, W - G.MARGIN, top + 20, REG, 1.05);
    } else {
      draw.textRight(ctx, BODY, status, 12, theme.textMuted, W - G.MARGIN, top + 20, REG, 1.05);
    }
  };

  P_.drawChrome = function (ctx) {
    this.drawHeader(ctx);
    this.drawTabs(ctx);
    this.drawFooter(ctx);
  };

  // ------------------------------------------------------------------
  //  title
  // ------------------------------------------------------------------
  P_.drawTitle = function (ctx) {
    this.drawBackdropLayer(ctx, null);
    if (this.toastTimer > 0) {      // the title has no footer, so show messages (e.g. "Save loaded") here
      draw.textCentered(ctx, BOLD, this.toastText, 13, theme.greenLight, this.W / 2, this.H - (this.portrait ? 64 : 22), REG, 1.05);
    }
    if (this.portrait) { this.drawTitlePortrait(ctx); return; }

    draw.diamond(ctx, 1100, 200, 232, Col(52, 92, 138), Col(176, 214, 244), Col(24, 46, 74));
    draw.bust(ctx, R(960, 300, 270, 420), 3, Col(22, 27, 36), Col(196, 160, 86, 80));

    draw.text(ctx, BOLD, 'A DETECTIVE STORY', 13, theme.gold, 90, 148, BOLDF, 3.4);
    draw.text(ctx, SERIF_B, 'THE LAST CLUE', 88, Col(0, 0, 0, 140), 90, 178, BOLDF, 1.06);
    draw.text(ctx, SERIF_B, 'THE LAST CLUE', 88, Col(241, 243, 247), 86, 172, BOLDF, 1.06);

    draw.rect(ctx, 90, 300, 560, 2, theme.goldDim);
    draw.rect(ctx, 90, 300, 190, 2, theme.goldLight);

    draw.text(ctx, SERIF, 'The Mystery of the Missing Diamond', 27, theme.goldLight, 90, 316, ITAL, 1.02);
    draw.text(ctx, BODY,
              "A valuable diamond is gone from the manager's office, and three people were in the building.",
              15, theme.textDim, 90, 362, REG, 1.03);
    draw.text(ctx, BODY, 'ENTER  start a new case', 12, theme.textMuted, 90, 646, REG, 1.15);
    draw.textRight(ctx, BODY, 'Object Oriented Programming project', 12, theme.textMuted,
                   this.W - 40, 686, REG, 1.05);
  };

  P_.drawTitlePortrait = function (ctx) {
    const W = this.W, H = this.H, cx = W / 2;
    const left = 24, inner = W - 48;
    const big = Math.min(66, Math.floor(inner / 5.6));

    draw.text(ctx, BOLD, 'A DETECTIVE STORY', 12, theme.gold, left, 56, BOLDF, 3.4);
    for (let i = 0; i < 2; i++) {
      const word = i === 0 ? 'THE LAST' : 'CLUE';
      const y = 84 + i * (big + 6);
      draw.text(ctx, SERIF_B, word, big, Col(0, 0, 0, 140), left + 3, y + 5, BOLDF, 1.06);
      draw.text(ctx, SERIF_B, word, big, Col(241, 243, 247), left, y, BOLDF, 1.06);
    }
    const ruleY = 84 + 2 * (big + 6) + 18;
    draw.rect(ctx, left, ruleY, inner, 2, theme.goldDim);
    draw.rect(ctx, left, ruleY, Math.round(inner * 0.34), 2, theme.goldLight);

    draw.text(ctx, SERIF, 'The Mystery of the Missing Diamond', 21, theme.goldLight, left, ruleY + 16, ITAL, 1.02);
    draw.wrapped(ctx, BODY,
                 "A valuable diamond is gone from the manager's office, and three people were in the building.",
                 15, theme.textDim, left, ruleY + 54, inner, 24, REG);

    // the art sits between the text and the buttons
    const zoneTop = ruleY + 150, zoneBottom = H - 270;
    const zoneH = Math.max(200, zoneBottom - zoneTop);
    const bustH = Math.min(360, zoneH);
    draw.bust(ctx, R(cx - 135, zoneBottom - bustH + 20, 270, bustH), 3, Col(22, 27, 36), Col(196, 160, 86, 80));
    draw.diamond(ctx, cx, zoneTop + 10 + Math.max(0, (zoneH - bustH) * 0.4), 150,
                 Col(52, 92, 138), Col(176, 214, 244), Col(24, 46, 74));

    draw.textCentered(ctx, BODY, 'Object Oriented Programming project', 12, theme.textMuted, cx, H - 30, REG, 1.05);
  };

  // ------------------------------------------------------------------
  //  goodbye (web-only: a browser tab cannot close itself)
  // ------------------------------------------------------------------
  P_.drawGoodbye = function (ctx) {
    this.drawBackdropLayer(ctx, Col(4, 6, 10, 175));
    const cx = this.W / 2;
    const cy = this.portrait ? this.H / 2 - 70 : 250;
    draw.textCentered(ctx, SERIF_B, 'THANKS FOR PLAYING', this.portrait ? 30 : 52, theme.goldLight, cx, cy, BOLDF, 1.1);
    draw.textCentered(ctx, SERIF, 'The case file is closed.', this.portrait ? 17 : 20, theme.textDim, cx, cy + (this.portrait ? 46 : 62), ITAL);
  };

  // ------------------------------------------------------------------
  //  case file
  // ------------------------------------------------------------------
  P_.drawCaseFile = function (ctx) {
    this.drawChrome(ctx);
    if (this.portrait) { this.drawCaseFilePortrait(ctx); return; }

    const left = R(40, 140, 740, 500), right = R(812, 140, 428, 500);
    draw.roundedRect(ctx, left, 12, Col(22, 28, 38, 236), theme.border, 1);
    draw.roundedRect(ctx, right, 12, Col(22, 28, 38, 236), theme.border, 1);

    this.sectionLabel(ctx, 'case file', 72, 168);

    let y = 200;
    for (const line of draw.wrap(SERIF_B, 32, this.game.getCase().getCaseTitle(), 660)) {
      draw.text(ctx, SERIF_B, line, 32, theme.text, 72, y, BOLDF, 1.02);
      y += 40;
    }
    draw.rect(ctx, 72, y + 14, 676, 1, theme.border);

    this.sectionLabel(ctx, 'the brief', 72, y + 32);
    draw.wrapped(ctx, BODY, this.game.getCase().getCaseDescription(), 16, theme.textDim, 72, y + 58, 676, 26);

    this.sectionLabel(ctx, 'objectives', 72, 470);
    this.drawObjectives(ctx, 72, 496, 32, 78, 96, 748, 14, 13);

    // right panel: the detective
    this.sectionLabel(ctx, 'lead detective', 844, 168);
    const portraitBox = R(844, 192, 364, 250);
    draw.roundedRect(ctx, portraitBox, 10, Col(15, 19, 26), theme.border, 1);
    draw.bust(ctx, R(884, 202, 284, 232), 3, Col(30, 37, 48), Col(196, 160, 86, 70));

    draw.text(ctx, SERIF_B, 'Detective ' + this.game.getDetective().getName(), 26, theme.text, 844, 460, BOLDF, 1.02);
    draw.text(ctx, BODY, this.game.getDetective().getSolvedCases() + ' solved cases', 14, theme.textDim, 844, 494, REG, 1.05);
    draw.rect(ctx, 844, 520, 364, 1, theme.border);
    this.drawStageRows(ctx, 844, 1208, 540, 30);
  };

  // the three objective rows (shared by both layouts)
  P_.drawObjectives = function (ctx, x, startY, pitch, dotX, textX, rightX, textSize, progSize) {
    const objectives = ['Interview all three suspects', 'Analyse all three pieces of evidence',
                        'Name the thief and submit a verdict'];
    const progress = [this.interrogatedCount() + '/' + this.suspectCount(),
                      this.analysedCount() + '/' + this.evidenceCount(),
                      this.game.getScore() > 0 ? 'done' : 'open'];
    for (let i = 0; i < 3; i++) {
      const rowY = startY + i * pitch;
      const done = (i === 0 && this.interrogatedCount() === this.suspectCount()) ||
                   (i === 1 && this.analysedCount() === this.evidenceCount()) ||
                   (i === 2 && this.game.getScore() > 0);
      draw.circle(ctx, dotX, rowY + 8, 6, done ? theme.green : Col(0, 0, 0, 0),
                  done ? theme.greenLight : theme.borderHi, 1.5);
      draw.text(ctx, BODY, objectives[i], textSize, done ? theme.text : theme.textDim, textX, rowY, REG, 1.02);
      draw.textRight(ctx, BOLD, progress[i], progSize, done ? theme.greenLight : theme.textMuted,
                     rightX, rowY + 8, BOLDF, 1.05);
    }
  };

  P_.drawStageRows = function (ctx, leftX, rightX, startY, pitch) {
    const labels = ['stage', 'score', 'stage goal'];
    const values = [String(this.stage), String(this.game.getScore()), 'close the case'];
    for (let i = 0; i < 3; i++) {
      const rowY = startY + i * pitch;
      draw.text(ctx, BODY, labels[i], 13, theme.textMuted, leftX, rowY, REG, 1.05);
      draw.textRight(ctx, BOLD, values[i], 14, theme.text, rightX, rowY + 8, BOLDF, 1.05);
    }
  };

  P_.drawCaseFilePortrait = function (ctx) {
    const P = this.P, m = P.m, cw = P.cw, inner = cw - 40;
    const caseObj = this.game.getCase();
    const titleLines = draw.wrap(SERIF_B, 24, caseObj.getCaseTitle(), inner);
    const descLines = draw.wrap(BODY, 15, caseObj.getCaseDescription(), inner);

    // panel A
    const top = P.CT + 10;
    let y = top + 20;
    const yTitle = y + 24;
    const yDivider = yTitle + titleLines.length * 31 + 8;
    const yBrief = yDivider + 16;
    const yDesc = yBrief + 24;
    const yObjLabel = yDesc + descLines.length * 24 + 14;
    const yRows = yObjLabel + 26;
    const panelA = R(m, top, cw, yRows + 3 * 30 + 6 - top);
    draw.roundedRect(ctx, panelA, 12, Col(22, 28, 38, 236), theme.border, 1);

    this.sectionLabel(ctx, 'case file', m + 20, y);
    titleLines.forEach((line, i) => draw.text(ctx, SERIF_B, line, 24, theme.text, m + 20, yTitle + i * 31, BOLDF, 1.02));
    draw.rect(ctx, m + 20, yDivider, inner, 1, theme.border);
    this.sectionLabel(ctx, 'the brief', m + 20, yBrief);
    draw.wrapped(ctx, BODY, caseObj.getCaseDescription(), 15, theme.textDim, m + 20, yDesc, inner, 24);
    this.sectionLabel(ctx, 'objectives', m + 20, yObjLabel);
    this.drawObjectives(ctx, m + 20, yRows, 30, m + 26, m + 44, m + cw - 20, 13, 13);

    // panel B: the detective
    const topB = panelA.top + panelA.height + 12;
    const boxH = 128;
    const yName = topB + 42 + boxH + 14;
    const yRows2 = yName + 70;
    const panelB = R(m, topB, cw, yRows2 + 3 * 26 + 8 - topB);
    draw.roundedRect(ctx, panelB, 12, Col(22, 28, 38, 236), theme.border, 1);
    this.sectionLabel(ctx, 'lead detective', m + 20, topB + 18);
    const box = R(m + 20, topB + 40, inner, boxH);
    draw.roundedRect(ctx, box, 10, Col(15, 19, 26), theme.border, 1);
    draw.bust(ctx, R(box.left + inner / 2 - 120, box.top + 4, 240, boxH - 8), 3, Col(30, 37, 48), Col(196, 160, 86, 70));
    draw.text(ctx, SERIF_B, 'Detective ' + this.game.getDetective().getName(), 24, theme.text, m + 20, yName, BOLDF, 1.02);
    draw.text(ctx, BODY, this.game.getDetective().getSolvedCases() + ' solved cases', 14, theme.textDim, m + 20, yName + 34, REG, 1.05);
    draw.rect(ctx, m + 20, yName + 60, inner, 1, theme.border);
    this.drawStageRows(ctx, m + 20, m + cw - 20, yRows2, 26);
  };

  // ------------------------------------------------------------------
  //  suspects
  // ------------------------------------------------------------------
  P_.findButton = function (id, value) {
    for (const b of this.buttons) if (b.id === id && b.value === value) return b;
    return null;
  };

  P_.drawSuspects = function (ctx) {
    this.drawChrome(ctx);
    if (this.portrait) { this.drawSuspectsPortrait(ctx); return; }

    draw.text(ctx, SERIF_B, 'Three people were in the building that night.', 20, theme.text, 40, 126, BOLDF, 1.02);
    draw.textRight(ctx, BODY, 'click a card to walk into the interview room', 12, theme.textMuted, 1240, 136, REG, 1.05);

    for (let i = 0; i < this.suspectCount(); i++) {
      const card = this.findButton(TLC.ids.kSuspectCard, i);
      if (!card) continue;
      const suspect = this.suspectAt(i);
      const x = card.rect.left, y = card.rect.top;
      const questioned = this.interrogated(i);

      draw.roundedRect(ctx, R(x + 1, y + 1, card.rect.width - 2, 190), 11, Col(14, 18, 25), TRANSPARENT, 0);
      draw.bust(ctx, R(x + 52, y + 14, 280, 170), i, Col(36, 45, 59), Col(190, 156, 84, 70));

      draw.text(ctx, SERIF_B, suspect.getName(), 23, theme.text, x + 24, y + 206, BOLDF, 1.02);
      draw.text(ctx, BODY, suspect.getAge() + '   ' + suspect.getOccupation(), 14, theme.textDim, x + 24, y + 240, REG, 1.02);
      draw.rect(ctx, x + 24, y + 266, 336, 1, theme.border);

      this.sectionLabel(ctx, 'motive', x + 24, y + 282);
      draw.wrapped(ctx, BODY, suspect.getMotive(), 15, theme.textDim, x + 24, y + 302, 336, 21);
      this.sectionLabel(ctx, 'alibi', x + 24, y + 378);
      draw.wrapped(ctx, SERIF, '"' + suspect.getAlibi() + '"', 14, theme.text, x + 24, y + 398, 336, 20, ITAL);

      draw.text(ctx, BOLD, questioned ? 'IN THE FILE' : 'NOT QUESTIONED YET', 12,
                questioned ? theme.greenLight : theme.amber, x + 24, y + 470, BOLDF, 1.5);
    }
  };

  P_.drawSuspectsPortrait = function (ctx) {
    const P = this.P, m = P.m, cw = P.cw;
    draw.wrapped(ctx, SERIF_B, 'Three people were in the building that night.', 16, theme.text, m, P.CT + 10, cw, 22, BOLDF);
    draw.text(ctx, BODY, 'tap a card to walk into the interview room', 12, theme.textMuted, m, P.CT + 38, REG, 1.05);

    for (let i = 0; i < this.suspectCount(); i++) {
      const r = P.suspectCards[i];
      const suspect = this.suspectAt(i);
      const x = r.left, y = r.top, tx = x + 148, tw = cw - 148 - 16;
      const questioned = this.interrogated(i);

      draw.roundedRect(ctx, R(x + 8, y + 8, 124, r.height - 16), 10, Col(14, 18, 25), TRANSPARENT, 0);
      draw.bust(ctx, R(x + 8, y + 12, 124, r.height - 20), i, Col(36, 45, 59), Col(190, 156, 84, 70));

      draw.text(ctx, SERIF_B, suspect.getName(), 22, theme.text, tx, y + 14, BOLDF, 1.02);
      draw.textRight(ctx, BOLD, questioned ? 'IN THE FILE' : 'NOT QUESTIONED YET', 10,
                     questioned ? theme.greenLight : theme.amber, x + cw - 14, y + 24, BOLDF, 1.3);
      draw.text(ctx, BODY, suspect.getAge() + '   ' + suspect.getOccupation(), 13, theme.textDim, tx, y + 46, REG, 1.02);
      draw.rect(ctx, tx, y + 70, tw, 1, theme.border);

      this.sectionLabel(ctx, 'motive', tx, y + 82);
      const motiveLines = draw.wrap(BODY, 14, suspect.getMotive(), tw).length;
      draw.wrapped(ctx, BODY, suspect.getMotive(), 14, theme.textDim, tx, y + 100, tw, 20);
      const yAlibi = y + 100 + motiveLines * 20 + 10;
      this.sectionLabel(ctx, 'alibi', tx, yAlibi);
      draw.wrapped(ctx, SERIF, '"' + suspect.getAlibi() + '"', 13, theme.text, tx, yAlibi + 20, tw, 18, ITAL);
    }
  };

  // ------------------------------------------------------------------
  //  witnesses
  // ------------------------------------------------------------------
  P_.drawWitnesses = function (ctx) {
    this.drawChrome(ctx);
    if (this.portrait) { this.drawWitnessesPortrait(ctx); return; }

    draw.text(ctx, SERIF_B, 'Two people saw something that night.', 20, theme.text, 40, 126, BOLDF, 1.02);
    draw.textRight(ctx, BODY, 'statements are taken word for word', 12, theme.textMuted, 1240, 136, REG, 1.05);

    for (let i = 0; i < this.witnessCount(); i++) {
      const witness = this.witnessAt(i);
      const x = 40 + i * 612, y = 170;
      draw.rect(ctx, x + 36, y + 54, 3, 150, theme.goldDim);
      draw.wrapped(ctx, SERIF, witness.getStatement(), 21, theme.text, x + 60, y + 52, 470, 33, ITAL);
      draw.rect(ctx, x + 36, y + 232, 516, 1, theme.border);

      draw.circle(ctx, x + 64, y + 280, 28, Col(38, 47, 61), theme.borderHi, 1.2);
      draw.textCentered(ctx, SERIF_B, witness.getName().substring(0, 1), 25, theme.goldLight, x + 64, y + 278, BOLDF);

      draw.text(ctx, BOLD, witness.getName(), 19, theme.text, x + 108, y + 262, BOLDF, 1.04);
      draw.text(ctx, BODY, 'Witness   ' + witness.getAge() + ' years old', 13, theme.textMuted, x + 108, y + 290, REG, 1.05);
      draw.text(ctx, BOLD, 'STATEMENT ON FILE', 11, theme.greenLight, x + 36, y + 332, BOLDF, 1.5);
    }
  };

  P_.drawWitnessesPortrait = function (ctx) {
    const P = this.P, m = P.m, cw = P.cw;
    draw.wrapped(ctx, SERIF_B, 'Two people saw something that night.', 17, theme.text, m, P.CT + 10, cw, 22, BOLDF);
    draw.text(ctx, BODY, 'statements are taken word for word', 12, theme.textMuted, m, P.CT + 38, REG, 1.05);

    for (let i = 0; i < this.witnessCount(); i++) {
      const witness = this.witnessAt(i);
      const r = P.witnessCards[i];
      const x = r.left, y = r.top;
      draw.rect(ctx, x + 22, y + 30, 3, 96, theme.goldDim);
      draw.wrapped(ctx, SERIF, witness.getStatement(), 19, theme.text, x + 42, y + 28, cw - 76, 29, ITAL);
      draw.rect(ctx, x + 22, y + 148, cw - 44, 1, theme.border);

      draw.circle(ctx, x + 50, y + 188, 26, Col(38, 47, 61), theme.borderHi, 1.2);
      draw.textCentered(ctx, SERIF_B, witness.getName().substring(0, 1), 23, theme.goldLight, x + 50, y + 186, BOLDF);
      draw.text(ctx, BOLD, witness.getName(), 18, theme.text, x + 90, y + 170, BOLDF, 1.04);
      draw.text(ctx, BODY, 'Witness   ' + witness.getAge() + ' years old', 13, theme.textMuted, x + 90, y + 198, REG, 1.05);
      draw.text(ctx, BOLD, 'STATEMENT ON FILE', 11, theme.greenLight, x + 22, y + 224, BOLDF, 1.5);
    }
  };

  // ------------------------------------------------------------------
  //  interrogation room
  // ------------------------------------------------------------------
  P_.drawInterrogation = function (ctx) {
    this.drawChrome(ctx);
    if (this.suspectIndex < 0 || this.suspectIndex >= this.suspectCount()) return;
    if (this.portrait) { this.drawInterrogationPortrait(ctx); return; }

    const suspect = this.suspectAt(this.suspectIndex);
    const questioned = this.interrogated(this.suspectIndex);

    draw.roundedRect(ctx, R(40, 140, 380, 500), 12, Col(20, 26, 35, 240), theme.border, 1);
    this.sectionLabel(ctx, 'interview room', 64, 164);

    const portraitBox = R(64, 190, 332, 300);
    draw.roundedRect(ctx, portraitBox, 10, Col(13, 17, 24), theme.border, 1);
    draw.verticalGradient(ctx, R(portraitBox.left + 1, portraitBox.top + 1, portraitBox.width - 2, portraitBox.height - 2),
                          Col(26, 33, 44), Col(11, 14, 20));
    draw.bust(ctx, R(96, 200, 268, 286), this.suspectIndex, Col(38, 47, 61), Col(196, 160, 86, 80));

    draw.text(ctx, SERIF_B, suspect.getName(), 24, theme.text, 64, 506, BOLDF, 1.02);
    draw.text(ctx, BODY, suspect.getAge() + '   ' + suspect.getOccupation(), 14, theme.textDim, 64, 540, REG, 1.02);
    draw.text(ctx, BOLD, questioned ? 'STATEMENT IN THE FILE' : 'NOT YET QUESTIONED', 12,
              questioned ? theme.greenLight : theme.amber, 64, 574, BOLDF, 1.5);

    const dialogue = R(444, 140, 796, 340);
    draw.roundedRect(ctx, dialogue, 12, Col(24, 30, 40, 246), theme.borderHi, 1);
    draw.roundedRect(ctx, R(dialogue.left + 2, dialogue.top + 2, dialogue.width - 4, 3), 2, Col(201, 162, 39, 90), TRANSPARENT, 0);
    this.sectionLabel(ctx, 'interview transcript', 468, 160);

    if (this.dialogue.length === 0) {
      draw.text(ctx, SERIF, 'Walk into the room and start the interview when you are ready.', 17, theme.textDim, 468, 200, ITAL);
      return;
    }
    draw.textRight(ctx, BODY, (this.dialogueIndex + 1) + ' / ' + this.dialogue.length, 12, theme.textMuted, 1216, 170, REG, 1.05);
    this.drawTranscript(ctx, this.dialogue, this.dialogueIndex, this.type, R(468, 196, 744, 236), 17, 25);
    if (this.type.done() && this.dialogueIndex + 1 < this.dialogue.length) {
      draw.text(ctx, BODY, 'click or SPACE for the next line', 12, theme.textMuted, 468, 448, REG, 1.05);
    }
  };

  P_.drawInterrogationPortrait = function (ctx) {
    const P = this.P, m = P.m, cw = P.cw;
    const suspect = this.suspectAt(this.suspectIndex);
    const questioned = this.interrogated(this.suspectIndex);

    draw.roundedRect(ctx, P.infoCard, 12, Col(20, 26, 35, 240), theme.border, 1);
    const pb = R(m + 14, P.infoCard.top + 12, 100, 100);
    draw.roundedRect(ctx, pb, 10, Col(13, 17, 24), theme.border, 1);
    draw.verticalGradient(ctx, R(pb.left + 1, pb.top + 1, pb.width - 2, pb.height - 2), Col(26, 33, 44), Col(11, 14, 20));
    draw.bust(ctx, R(pb.left + 4, pb.top + 4, pb.width - 8, pb.height - 8), this.suspectIndex, Col(38, 47, 61), Col(196, 160, 86, 80));
    const tx = m + 132, top = P.infoCard.top;
    this.sectionLabel(ctx, 'interview room', tx, top + 16);
    draw.text(ctx, SERIF_B, suspect.getName(), 22, theme.text, tx, top + 40, BOLDF, 1.02);
    draw.text(ctx, BODY, suspect.getAge() + '   ' + suspect.getOccupation(), 13, theme.textDim, tx, top + 72, REG, 1.02);
    draw.text(ctx, BOLD, questioned ? 'STATEMENT IN THE FILE' : 'NOT YET QUESTIONED', 11,
              questioned ? theme.greenLight : theme.amber, tx, top + 98, BOLDF, 1.4);

    const t = P.transcript;
    draw.roundedRect(ctx, t, 12, Col(24, 30, 40, 246), theme.borderHi, 1);
    draw.roundedRect(ctx, R(t.left + 2, t.top + 2, t.width - 4, 3), 2, Col(201, 162, 39, 90), TRANSPARENT, 0);
    this.sectionLabel(ctx, 'interview transcript', t.left + 20, t.top + 16);

    if (this.dialogue.length === 0) {
      draw.wrapped(ctx, SERIF, 'Walk into the room and start the interview when you are ready.', 16, theme.textDim,
                   t.left + 20, t.top + 50, t.width - 40, 24, ITAL);
      return;
    }
    draw.textRight(ctx, BODY, (this.dialogueIndex + 1) + ' / ' + this.dialogue.length, 12, theme.textMuted,
                   t.left + t.width - 20, t.top + 22, REG, 1.05);
    this.drawTranscript(ctx, this.dialogue, this.dialogueIndex, this.type,
                        R(t.left + 20, t.top + 46, t.width - 40, t.height - 46 - 34), 16, 23, 16);
    if (this.type.done() && this.dialogueIndex + 1 < this.dialogue.length) {
      draw.text(ctx, BODY, 'tap anywhere for the next line', 12, theme.textMuted, t.left + 20, t.top + t.height - 26, REG, 1.05);
    }
  };

  // ------------------------------------------------------------------
  //  evidence lab
  // ------------------------------------------------------------------
  P_.drawEvidence = function (ctx) {
    this.drawChrome(ctx);
    if (this.portrait) { this.drawEvidencePortrait(ctx); return; }

    draw.text(ctx, SERIF_B, 'Three pieces of evidence, one thief.', 20, theme.text, 40, 126, BOLDF, 1.02);

    const barWidth = 300, barX = 1240 - barWidth;
    draw.textRight(ctx, BOLD, this.analysedCount() + ' of ' + this.evidenceCount() + ' analysed', 12,
                   theme.textMuted, 1240, 130, BOLDF, 1.05);
    draw.roundedRect(ctx, R(barX, 148, barWidth, 7), 4, Col(255, 255, 255, 20), TRANSPARENT, 0);
    const ratio = this.evidenceCount() > 0 ? this.analysedCount() / this.evidenceCount() : 0;
    if (ratio > 0) draw.roundedRect(ctx, R(barX, 148, barWidth * ratio, 7), 4, theme.amber, TRANSPARENT, 0);

    for (let i = 0; i < this.evidenceCount(); i++) {
      const card = this.findButton(TLC.ids.kEvidenceCard, i);
      if (!card) continue;
      const clue = this.evidenceAt(i);
      const x = card.rect.left, y = card.rect.top;
      const done = this.analysed(i);
      const accent = done ? theme.greenLight : theme.amber;

      draw.verticalGradient(ctx, R(x + 2, y + 2, 100, 96), Col(32, 40, 53), Col(18, 23, 31));
      draw.evidenceIcon(ctx, R(x + 26, y + 26, 76, 70), clue.getType(), accent);

      draw.text(ctx, BOLD, upper(clue.getType()), 12, accent, x + 126, y + 24, BOLDF, 1.5);
      draw.wrapped(ctx, BODY, clue.getDescription(), 15, theme.text, x + 126, y + 48, 230, 20);
      draw.text(ctx, BODY, 'evidence #' + clue.getEvidenceID(), 13, theme.textMuted, x + 26, y + 122, REG, 1.02);
      draw.rect(ctx, x + 26, y + 160, 332, 1, theme.border);
      draw.text(ctx, BOLD, done ? 'ANALYSED' : 'CLICK TO ANALYSE', 12, accent, x + 26, y + 178, BOLDF, 1.4);
    }

    draw.roundedRect(ctx, R(40, 404, 1200, 216), 12, Col(17, 22, 30, 244), theme.border, 1);
    this.sectionLabel(ctx, 'lab report', 64, 424);

    if (this.lab.length === 0) {
      draw.text(ctx, SERIF, 'Pick a piece of evidence above and the lab will work on it.', 17, theme.textMuted, 64, 470, ITAL);
      return;
    }
    draw.textRight(ctx, BODY, (this.labIndex + 1) + ' / ' + this.lab.length, 12, theme.textMuted, 1216, 434, REG, 1.05);
    this.drawTranscript(ctx, this.lab, this.labIndex, this.labType, R(64, 450, 940, 116), 16, 24);
    if (this.labType.done() && this.labIndex + 1 < this.lab.length) {
      draw.text(ctx, BODY, 'click or SPACE for the next line', 12, theme.textMuted, 64, 578, REG, 1.05);
    }
  };

  P_.drawEvidencePortrait = function (ctx) {
    const P = this.P, m = P.m, cw = P.cw;
    draw.text(ctx, SERIF_B, 'Three pieces of evidence, one thief.', 15, theme.text, m, P.CT + 8, BOLDF, 1.02);
    draw.textRight(ctx, BOLD, this.analysedCount() + ' of ' + this.evidenceCount() + ' analysed', 11, theme.textMuted,
                   m + cw, P.CT + 15, BOLDF, 1.05);
    draw.roundedRect(ctx, R(m, P.CT + 34, cw, 6), 3, Col(255, 255, 255, 20), TRANSPARENT, 0);
    const ratio = this.evidenceCount() > 0 ? this.analysedCount() / this.evidenceCount() : 0;
    if (ratio > 0) draw.roundedRect(ctx, R(m, P.CT + 34, cw * ratio, 6), 3, theme.amber, TRANSPARENT, 0);

    for (let i = 0; i < this.evidenceCount(); i++) {
      const r = P.evCards[i];
      const clue = this.evidenceAt(i);
      const x = r.left, y = r.top, tx = x + 100;
      const done = this.analysed(i);
      const accent = done ? theme.greenLight : theme.amber;

      draw.verticalGradient(ctx, R(x + 2, y + 2, 82, r.height - 4), Col(32, 40, 53), Col(18, 23, 31));
      draw.evidenceIcon(ctx, R(x + 8, y + 10, 70, 70), clue.getType(), accent);

      draw.text(ctx, BOLD, upper(clue.getType()), 12, accent, tx, y + 13, BOLDF, 1.5);
      draw.textRight(ctx, BODY, 'evidence #' + clue.getEvidenceID(), 12, theme.textMuted, x + cw - 14, y + 19, REG, 1.02);
      draw.wrapped(ctx, BODY, clue.getDescription(), 14, theme.text, tx, y + 36, cw - 100 - 14, 19);
      draw.textRight(ctx, BOLD, done ? 'ANALYSED' : 'TAP TO ANALYSE', 11, accent, x + cw - 14, y + r.height - 12, BOLDF, 1.3);
    }

    const lab = P.lab;
    draw.roundedRect(ctx, lab, 12, Col(17, 22, 30, 244), theme.border, 1);
    this.sectionLabel(ctx, 'lab report', lab.left + 20, lab.top + 16);
    if (this.lab.length === 0) {
      draw.wrapped(ctx, SERIF, 'Pick a piece of evidence above and the lab will work on it.', 16, theme.textMuted,
                   lab.left + 20, lab.top + 54, lab.width - 40, 24, ITAL);
      return;
    }
    draw.textRight(ctx, BODY, (this.labIndex + 1) + ' / ' + this.lab.length, 12, theme.textMuted,
                   lab.left + lab.width - 20, lab.top + 22, REG, 1.05);
    this.drawTranscript(ctx, this.lab, this.labIndex, this.labType,
                        R(lab.left + 20, lab.top + 44, lab.width - 40, lab.height - 44 - 62), 15, 22, 14);
  };

  // ------------------------------------------------------------------
  //  verdict
  // ------------------------------------------------------------------
  P_.drawVerdict = function (ctx) {
    this.drawChrome(ctx);
    if (this.portrait) { this.drawVerdictPortrait(ctx); return; }

    draw.text(ctx, SERIF_B, 'Name the thief.', 34, theme.text, 40, 122, BOLDF, 1.02);
    draw.text(ctx, BODY, 'One verdict closes the case: +100 for the right name, -20 for a wrong one.', 14,
              theme.textDim, 40, 168, REG, 1.02);

    for (let i = 0; i < this.suspectCount(); i++) {
      const option = this.findButton(TLC.ids.kVerdictOption, i);
      if (!option) continue;
      const suspect = this.suspectAt(i);
      const x = option.rect.left, y = option.rect.top;
      const chosen = i === this.verdictIndex;

      draw.circle(ctx, x + 38, y + 48, 11, chosen ? theme.gold : TRANSPARENT, chosen ? theme.goldLight : theme.borderHi, 1.6);
      if (chosen) draw.circle(ctx, x + 38, y + 48, 4, Col(24, 20, 8));

      draw.text(ctx, SERIF_B, suspect.getName(), 24, theme.text, x + 64, y + 26, BOLDF, 1.02);
      draw.text(ctx, BODY, suspect.getAge() + '   ' + suspect.getOccupation(), 13, theme.textDim, x + 64, y + 60, REG, 1.02);
      draw.wrapped(ctx, BODY, suspect.getMotive(), 13, theme.textMuted, x + 64, y + 86, 286, 19);
    }

    draw.roundedRect(ctx, R(40, 500, 1200, 126), 12, Col(17, 22, 30, 232), theme.border, 1);
    this.sectionLabel(ctx, 'what the evidence says', 64, 514);

    for (let i = 0; i < this.evidenceCount(); i++) {
      const columnX = 64 + i * 388;
      const done = this.analysed(i);
      draw.text(ctx, BOLD, upper(this.evidenceAt(i).getType()), 11, done ? theme.amber : theme.textMuted, columnX, 538, BOLDF, 1.4);
      draw.wrapped(ctx, BODY, done ? this.analysisOf(i) : 'Not analysed yet.', 13,
                   done ? theme.textDim : theme.textMuted, columnX, 558, 360, 19, done ? REG : ITAL);
    }
  };

  P_.drawVerdictPortrait = function (ctx) {
    const P = this.P, m = P.m, cw = P.cw;
    draw.text(ctx, SERIF_B, 'Name the thief.', 28, theme.text, m, P.CT + 8, BOLDF, 1.02);
    draw.wrapped(ctx, BODY, 'One verdict closes the case: +100 for the right name, -20 for a wrong one.', 13,
                 theme.textDim, m, P.CT + 48, cw, 19, REG);

    for (let i = 0; i < this.suspectCount(); i++) {
      const r = P.options[i];
      const suspect = this.suspectAt(i);
      const x = r.left, y = r.top;
      const chosen = i === this.verdictIndex;
      draw.circle(ctx, x + 30, y + 45, 11, chosen ? theme.gold : TRANSPARENT, chosen ? theme.goldLight : theme.borderHi, 1.6);
      if (chosen) draw.circle(ctx, x + 30, y + 45, 4, Col(24, 20, 8));
      draw.text(ctx, SERIF_B, suspect.getName(), 22, theme.text, x + 58, y + 14, BOLDF, 1.02);
      draw.text(ctx, BODY, suspect.getAge() + '   ' + suspect.getOccupation(), 13, theme.textDim, x + 58, y + 46, REG, 1.02);
      draw.wrapped(ctx, BODY, suspect.getMotive(), 12, theme.textMuted, x + 58, y + 66, cw - 74, 17);
    }

    const f = P.findings;
    draw.roundedRect(ctx, f, 12, Col(17, 22, 30, 232), theme.border, 1);
    this.sectionLabel(ctx, 'what the evidence says', f.left + 20, f.top + 14);
    const rowH = (f.height - 40 - 6) / 3;
    for (let i = 0; i < this.evidenceCount(); i++) {
      const y = f.top + 38 + i * rowH;
      const done = this.analysed(i);
      draw.text(ctx, BOLD, upper(this.evidenceAt(i).getType()), 11, done ? theme.amber : theme.textMuted, f.left + 20, y, BOLDF, 1.4);
      draw.wrapped(ctx, BODY, done ? this.analysisOf(i) : 'Not analysed yet.', 12,
                   done ? theme.textDim : theme.textMuted, f.left + 20, y + 16, f.width - 40, 16, done ? REG : ITAL);
    }
  };

  // ------------------------------------------------------------------
  //  result
  // ------------------------------------------------------------------
  P_.drawResult = function (ctx) {
    this.drawBackdropLayer(ctx, Col(4, 6, 10, 175));
    const portrait = this.portrait;
    const panel = portrait ? this.P.resultPanel : R(240, 130, 800, 470);
    const accent = this.resultCorrect ? theme.green : theme.red;
    const accentLight = this.resultCorrect ? theme.greenLight : theme.redLight;

    draw.roundedRect(ctx, panel, 16, Col(20, 25, 34, 250), accent, 1.6);
    draw.roundedRect(ctx, R(panel.left + 2, panel.top + 2, panel.width - 4, 4), 2,
                     Col(accent.r, accent.g, accent.b, 170), TRANSPARENT, 0);

    const cx = panel.left + panel.width * 0.5;
    const heading = this.resultCorrect ? 'CASE SOLVED' : 'WRONG SUSPECT';
    const name = this.resultSuspect >= 0 && this.resultSuspect < this.suspectCount()
      ? this.suspectAt(this.resultSuspect).getName() : 'that suspect';
    const body = this.resultCorrect
      ? 'You named ' + name + '. The diamond is recovered and the case is closed.'
      : 'You named ' + name + ', but the evidence pointed somewhere else. The case goes cold.';
    const detail = 'stage ' + this.stage + '\nevidence ' + this.analysedCount() + ' of ' + this.evidenceCount() +
                   ' analysed\ninterviews ' + this.interrogatedCount() + ' of ' + this.suspectCount();
    const points = this.resultCorrect ? '+100 points for naming the guilty suspect.'
                                      : '-20 points. Score never drops below zero.';

    if (portrait) {
      const m = panel.left + 24, top = panel.top;
      draw.textCentered(ctx, SERIF_B, heading, 38, accentLight, cx, top + 66, BOLDF, 1.12);
      const lines = draw.wrap(SERIF, 16, body, panel.width - 70);
      lines.forEach((line, i) => draw.textCentered(ctx, SERIF, line, 16, theme.textDim, cx, top + 126 + i * 25, ITAL));
      const yDiv = top + 126 + lines.length * 25 + 18;
      draw.rect(ctx, m, yDiv, panel.width - 48, 1, theme.border);
      draw.text(ctx, BOLD, 'FINAL SCORE', 12, theme.gold, m, yDiv + 22, BOLDF, 2.2);
      draw.text(ctx, SERIF_B, String(this.game.getScore()), 52, theme.goldLight, m - 2, yDiv + 40, BOLDF, 1.02);
      draw.wrapped(ctx, BODY, detail, 13, theme.textMuted, m + 150, yDiv + 30, panel.width - 48 - 150, 22);
      draw.text(ctx, BODY, points, 13, this.resultCorrect ? theme.greenLight : theme.redLight, m, yDiv + 118, REG, 1.02);
      return;
    }

    draw.textCentered(ctx, SERIF_B, heading, 52, accentLight, cx, panel.top + 76, BOLDF, 1.12);
    draw.textCentered(ctx, SERIF, body, 17, theme.textDim, cx, panel.top + 138, ITAL);
    draw.rect(ctx, panel.left + 120, panel.top + 190, 560, 1, theme.border);
    draw.text(ctx, BOLD, 'FINAL SCORE', 12, theme.gold, panel.left + 120, panel.top + 216, BOLDF, 2.2);
    draw.text(ctx, SERIF_B, String(this.game.getScore()), 56, theme.goldLight, panel.left + 118, panel.top + 234, BOLDF, 1.02);
    draw.wrapped(ctx, BODY, detail, 13, theme.textMuted, panel.left + 330, panel.top + 226, 340, 22);
    draw.text(ctx, BODY, points, 13, this.resultCorrect ? theme.greenLight : theme.redLight,
              panel.left + 120, panel.top + 322, REG, 1.02);
  };
})(typeof window !== 'undefined' ? window : globalThis);
