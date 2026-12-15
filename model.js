// =====================================================================
//  THE LAST CLUE - game model (web port of Project.h / Project.cpp)
//
//  This is the team's model, class for class and rule for rule:
//  Person / Detective / Suspect / Witness / Evidence / Fingerprint /
//  CCTVFootage / DocumentEvidence / Case / Interrogation / ScoreManager /
//  SaveManager / GameManager.  Same names, same data, same scoring
//  (+100 right, -20 wrong, never below 0).
//
//  Only one thing differs from the C++ original: SaveManager used to
//  write a file called save.txt next to the exe.  A web page cannot write
//  files, so the very same two lines ("score" then "stage") are stored in
//  the browser's localStorage under the key "save.txt".
// =====================================================================
(function (g) {
  'use strict';
  const TLC = (g.TLC = g.TLC || {});

  // ---- tiny storage layer (localStorage, with an in-memory fallback) ----
  const memory = {};
  const storage = {
    has(name) {
      try { if (g.localStorage) return g.localStorage.getItem(name) !== null; } catch (e) { /* blocked */ }
      return Object.prototype.hasOwnProperty.call(memory, name);
    },
    get(name) {
      try { if (g.localStorage) return g.localStorage.getItem(name); } catch (e) { /* blocked */ }
      return Object.prototype.hasOwnProperty.call(memory, name) ? memory[name] : null;
    },
    set(name, value) {
      try { if (g.localStorage) { g.localStorage.setItem(name, value); return true; } } catch (e) { /* blocked */ }
      memory[name] = value;
      return true;
    },
    remove(name) {
      try { if (g.localStorage) g.localStorage.removeItem(name); } catch (e) { /* blocked */ }
      delete memory[name];
    },
  };
  TLC.storage = storage;

  // ------------------------------ PERSON ------------------------------
  class Person {
    constructor(id, name, age) {
      this.id = id;
      this.name = name;
      this.age = age;
    }
    getID() { return this.id; }
    getName() { return this.name; }
    getAge() { return this.age; }
    displayInfo() {
      return 'ID: ' + this.id + '\nName: ' + this.name + '\nAge: ' + this.age;
    }
  }

  // ----------------------------- DETECTIVE -----------------------------
  class Detective extends Person {
    constructor(id, name, age, solvedCases) {
      super(id, name, age);
      this.solvedCases = solvedCases;
    }
    getSolvedCases() { return this.solvedCases; }
    displayInfo() { return super.displayInfo() + '\nSolved Cases: ' + this.solvedCases; }
  }

  // ------------------------------ SUSPECT ------------------------------
  class Suspect extends Person {
    constructor(id, name, age, occupation, motive, alibi, isGuilty) {
      super(id, name, age);
      this.occupation = occupation;
      this.motive = motive;
      this.alibi = alibi;
      this.isGuilty = isGuilty;
    }
    getOccupation() { return this.occupation; }
    getMotive() { return this.motive; }
    getAlibi() { return this.alibi; }
    checkGuilt() { return this.isGuilty; }
    displayInfo() { return super.displayInfo() + '\nOccupation: ' + this.occupation; }
  }

  // ------------------------------ WITNESS ------------------------------
  class Witness extends Person {
    constructor(id, name, age, statement) {
      super(id, name, age);
      this.statement = statement;
    }
    getStatement() { return this.statement; }
    displayInfo() { return super.displayInfo() + '\nStatement: ' + this.statement; }
  }

  // ----------------------- EVIDENCE (abstract base) ---------------------
  class Evidence {
    constructor(evidenceID, description) {
      if (new.target === Evidence) {
        throw new TypeError('Evidence is abstract: use Fingerprint, CCTVFootage or DocumentEvidence');
      }
      this.evidenceID = evidenceID;
      this.description = description;
    }
    getEvidenceID() { return this.evidenceID; }
    getDescription() { return this.description; }
    analyze() { throw new Error('analyze() is pure virtual'); }
    getType() { throw new Error('getType() is pure virtual'); }
  }

  class Fingerprint extends Evidence {
    constructor(id, description, location, matched) {
      super(id, description);
      this.location = location;
      this.matched = matched;
    }
    analyze() {
      if (this.matched) return 'Fingerprint found at ' + this.location + ' matches a suspect.';
      return 'Fingerprint found at ' + this.location + ' has no match.';
    }
    getType() { return 'Fingerprint'; }
  }

  class CCTVFootage extends Evidence {
    constructor(id, description, cameraLocation, footageDescription, suspiciousActivity) {
      super(id, description);
      this.cameraLocation = cameraLocation;
      this.footageDescription = footageDescription;
      this.suspiciousActivity = suspiciousActivity;
    }
    analyze() {
      if (this.suspiciousActivity) {
        return 'Suspicious activity recorded by camera at ' + this.cameraLocation +
               '. Details: ' + this.footageDescription;
      }
      return 'No suspicious activity found in the footage.';
    }
    getType() { return 'CCTV Footage'; }
  }

  class DocumentEvidence extends Evidence {
    constructor(id, description, documentName, documentContent, relevant) {
      super(id, description);
      this.documentName = documentName;
      this.documentContent = documentContent;
      this.relevant = relevant;
    }
    analyze() {
      if (this.relevant) {
        return 'Relevant information found in ' + this.documentName + ': ' + this.documentContent;
      }
      return 'No useful information found in ' + this.documentName + '.';
    }
    getType() { return 'Document'; }
  }

  // -------------------------------- CASE --------------------------------
  class Case {
    constructor(title, description) {
      this.caseTitle = title;
      this.caseDescription = description;
      this.suspects = [];
      this.witnesses = [];
      this.evidenceList = [];
    }
    addSuspect(suspect) { this.suspects.push(suspect); }
    addWitness(witness) { this.witnesses.push(witness); }
    addEvidence(evidence) { this.evidenceList.push(evidence); }
    getCaseTitle() { return this.caseTitle; }
    getCaseDescription() { return this.caseDescription; }
    getSuspects() { return this.suspects; }
    getWitnesses() { return this.witnesses; }
    getEvidence() { return this.evidenceList; }
  }

  // ----------------------------- INTERROGATION --------------------------
  class Interrogation {
    constructor() { this.interrogationRecords = []; }
    interrogate(suspect) {
      const record = 'Suspect: ' + suspect.getName() +
                     '\nMotive: ' + suspect.getMotive() +
                     '\nAlibi: ' + suspect.getAlibi();
      this.addRecord(record);
      return record;
    }
    addRecord(record) { this.interrogationRecords.push(record); }
    getRecords() { return this.interrogationRecords; }
  }

  // ----------------------------- SCORE MANAGER --------------------------
  class ScoreManager {
    constructor() { this.score = 0; }
    addPoints(points) { if (points > 0) this.score += points; }
    subtractPoints(points) {
      if (points > 0) {
        this.score -= points;
        if (this.score < 0) this.score = 0;
      }
    }
    getScore() { return this.score; }
    resetScore() { this.score = 0; }
  }

  // ------------------------------ SAVE MANAGER --------------------------
  //  Same file format as the C++ version: "<score>\n<stage>\n".
  class SaveManager {
    saveProgress(score, stage, fileName) {
      return storage.set(fileName, score + '\n' + stage + '\n') === true;
    }
    // returns {score, stage} or null (the C++ one returned false and filled two ints)
    loadProgress(fileName) {
      const text = storage.get(fileName);
      if (text === null || text === undefined) return null;
      const parts = String(text).trim().split(/\s+/);
      if (parts.length < 2) return null;
      if (!/^[+-]?\d+$/.test(parts[0]) || !/^[+-]?\d+$/.test(parts[1])) return null;
      return { score: parseInt(parts[0], 10), stage: parseInt(parts[1], 10) };
    }
  }

  // ------------------------------ GAME MANAGER --------------------------
  class GameManager {
    constructor() {
      this.detective = new Detective(1, 'Adam', 35, 4);
      this.currentCase = new Case('The Mystery of the Missing Diamond',
                                  "A valuable diamond disappeared from the manager's office.");
      this.interrogation = new Interrogation();
      this.scoreManager = new ScoreManager();
      this.saveManager = new SaveManager();
      this.gameFinished = false;

      this.currentCase.addSuspect(new Suspect(101, 'John', 40, 'Manager',
        'Financial problems', 'He said he was in his office.', false));
      this.currentCase.addSuspect(new Suspect(102, 'David', 32, 'Security Guard',
        'Wanted revenge', 'He said he was checking the main entrance.', true));
      this.currentCase.addSuspect(new Suspect(103, 'Sarah', 28, 'Secretary',
        'Wanted to sell the diamond', 'She said she had left the building.', false));

      this.currentCase.addWitness(new Witness(201, 'Michael', 45, 'I saw someone near the office.'));
      this.currentCase.addWitness(new Witness(202, 'Emma', 30, 'I heard a strange sound near the office.'));

      this.currentCase.addEvidence(new Fingerprint(301,
        'A fingerprint was found on the office door.', 'Office Door', true));
      this.currentCase.addEvidence(new CCTVFootage(302,
        'Security camera recording.', 'Main Entrance',
        'A person entered the building during the night.', true));
      this.currentCase.addEvidence(new DocumentEvidence(303,
        'A financial document was found.', 'Financial Report',
        'An unusual payment was recorded.', true));
    }
    getDetective() { return this.detective; }
    getCase() { return this.currentCase; }
    interrogateSuspect(suspectIndex) {
      const suspects = this.currentCase.getSuspects();
      if (suspectIndex < 0 || suspectIndex >= suspects.length) return 'Invalid suspect number.';
      return this.interrogation.interrogate(suspects[suspectIndex]);
    }
    analyzeEvidence() {
      return this.currentCase.getEvidence().map((e) => e.analyze());
    }
    submitVerdict(suspectIndex) {
      const suspects = this.currentCase.getSuspects();
      if (this.gameFinished || suspectIndex < 0 || suspectIndex >= suspects.length) return false;
      this.gameFinished = true;
      if (suspects[suspectIndex].checkGuilt()) {
        this.scoreManager.addPoints(100);
        return true;
      }
      this.scoreManager.subtractPoints(20);
      return false;
    }
    getScore() { return this.scoreManager.getScore(); }
    saveGame(stage, fileName) {
      return this.saveManager.saveProgress(this.getScore(), stage, fileName);
    }
    // returns the saved stage, or null when there is no readable save
    loadGame(fileName) {
      const saved = this.saveManager.loadProgress(fileName);
      if (saved === null) return null;
      this.scoreManager.resetScore();
      this.scoreManager.addPoints(saved.score);
      return saved.stage;
    }
    isGameFinished() { return this.gameFinished; }
  }

  Object.assign(TLC, {
    Person, Detective, Suspect, Witness, Evidence, Fingerprint, CCTVFootage,
    DocumentEvidence, Case, Interrogation, ScoreManager, SaveManager, GameManager,
  });
})(typeof window !== 'undefined' ? window : globalThis);
