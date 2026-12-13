#include <iostream>
#include <string>
#include <vector>
#include <memory>
using namespace std;
//         PERSON
class Person {
protected:
    int id;
    string name;
    int age;
public:
    Person(int id, string name, int age);
    int getID() const;
    string getName() const;
    int getAge() const;
    virtual string displayInfo() const;
    virtual ~Person() {}
};
//           DETECTIVE
class Detective : public Person {
private:
    int solvedCases;
public:
    Detective(int id, string name, int age, int solvedCases);
    int getSolvedCases() const;
    string displayInfo() const override;
};
//            SUSPECT
class Suspect : public Person {
private:
    string occupation;
    string motive;
    string alibi;
    bool isGuilty;
public:
    Suspect(int id, string name, int age,
            string occupation, string motive,
            string alibi, bool isGuilty);
    string getOccupation() const;
    string getMotive() const;
    string getAlibi() const;
    bool checkGuilt() const;
    string displayInfo() const override;
};
//             WITNESS
class Witness : public Person {
private:
    string statement;
public:
    Witness(int id, string name, int age, string statement);
    string getStatement() const;
    string displayInfo() const override;
};
//             EVIDENCE
class Evidence {
protected:
    int evidenceID;
    string description;
public:
    Evidence(int evidenceID, string description);
    int getEvidenceID() const;
    string getDescription() const;
    virtual string analyze() const = 0;
    virtual string getType() const = 0;
    virtual ~Evidence() {}
};
//            FINGERPRINT
class Fingerprint : public Evidence {
private:
    string location;
    bool matched;
public:
    Fingerprint(int id, string description,
                string location, bool matched);
    string analyze() const override;
    string getType() const override;
};
//            CCTV FOOTAGE
class CCTVFootage : public Evidence {
private:
    string cameraLocation;
    string footageDescription;
    bool suspiciousActivity;
public:
    CCTVFootage(int id, string description,
                string cameraLocation,
                string footageDescription,
                bool suspiciousActivity);
    string analyze() const override;
    string getType() const override;
};
//          DOCUMENT EVIDENCE
class DocumentEvidence : public Evidence {
private:
    string documentName;
    string documentContent;
    bool relevant;
public:
    DocumentEvidence(int id, string description,
                     string documentName,
                     string documentContent,
                     bool relevant);
    string analyze() const override;
    string getType() const override;
};
//               CASE
class Case {
private:
    string caseTitle;
    string caseDescription;
    vector<Suspect> suspects;
    vector<Witness> witnesses;
    vector<shared_ptr<Evidence>> evidenceList;
public:
    Case(string title, string description);
    void addSuspect(const Suspect& suspect);
    void addWitness(const Witness& witness);
    void addEvidence(shared_ptr<Evidence> evidence);
    string getCaseTitle() const;
    string getCaseDescription() const;
    const vector<Suspect>& getSuspects() const;
    const vector<Witness>& getWitnesses() const;
    const vector<shared_ptr<Evidence>>& getEvidence() const;
};
//            INTERROGATION
class Interrogation {
private:
    vector<string> interrogationRecords;
public:
    string interrogate(const Suspect& suspect);
    void addRecord(const string& record);
    const vector<string>& getRecords() const;
};
//          SCORE MANAGER
class ScoreManager {
private:
    int score;
public:
    ScoreManager();
    void addPoints(int points);
    void subtractPoints(int points);
    int getScore() const;
    void resetScore();
};
//           SAVE MANAGER
class SaveManager {
public:
    bool saveProgress(int score, int stage,
                      const string& fileName);
    bool loadProgress(int& score, int& stage,
                      const string& fileName);
};
//          GAME MANAGER
class GameManager {
private:
    Detective detective;
    Case currentCase;
    Interrogation interrogation;
    ScoreManager scoreManager;
    SaveManager saveManager;
    bool gameFinished;
public:
    GameManager();
    const Detective& getDetective() const;
    const Case& getCase() const;
    string interrogateSuspect(int suspectIndex);
    vector<string> analyzeEvidence();
    bool submitVerdict(int suspectIndex);
    int getScore() const;
    bool saveGame(int stage, const string& fileName);
    bool loadGame(int& stage, const string& fileName);
    bool isGameFinished() const;
};