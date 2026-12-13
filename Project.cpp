
#include "project.h"
#include <fstream>
#include <sstream>
// Person Class
Person::Person(int id, string name, int age) {
    this->id = id;
    this->name = name;
    this->age = age;
}
int Person::getID() const {
    return id;
}
string Person::getName() const {
    return name;
}
int Person::getAge() const {
    return age;
}
string Person::displayInfo() const {
    ostringstream info;
    info << "ID: " << id << "\nName: " << name << "\nAge: " << age;
    return info.str();
}
// Detective Class
Detective::Detective(int id, string name, int age, int solvedCases)
    : Person(id, name, age) {
    this->solvedCases = solvedCases;
}
int Detective::getSolvedCases() const {
    return solvedCases;
}
string Detective::displayInfo() const {
    return Person::displayInfo() + "\nSolved Cases: " + to_string(solvedCases);
}
// Suspect Class
Suspect::Suspect(int id, string name, int age, string occupation,
                 string motive, string alibi, bool isGuilty)
    : Person(id, name, age) {
    this->occupation = occupation;
    this->motive = motive;
    this->alibi = alibi;
    this->isGuilty = isGuilty;
}
string Suspect::getOccupation() const {
    return occupation;
}
string Suspect::getMotive() const {
    return motive;
}
string Suspect::getAlibi() const {
    return alibi;
}
bool Suspect::checkGuilt() const {
    return isGuilty;
}
string Suspect::displayInfo() const {
    return Person::displayInfo() + "\nOccupation: " + occupation;
}
// Witness Class
Witness::Witness(int id, string name, int age, string statement)
    : Person(id, name, age) {
    this->statement = statement;
}
string Witness::getStatement() const {
    return statement;
}
string Witness::displayInfo() const {
    return Person::displayInfo() + "\nStatement: " + statement;
}
// Evidence Class
Evidence::Evidence(int evidenceID, string description) {
    this->evidenceID = evidenceID;
    this->description = description;
}
int Evidence::getEvidenceID() const {
    return evidenceID;
}
string Evidence::getDescription() const {
    return description;
}
// Fingerprint Class
Fingerprint::Fingerprint(int id, string description, string location, bool matched)
    : Evidence(id, description) {
    this->location = location;
    this->matched = matched;
}
string Fingerprint::analyze() const {
    if (matched)
        return "Fingerprint found at " + location + " matches a suspect.";
    return "Fingerprint found at " + location + " has no match.";
}
string Fingerprint::getType() const {
    return "Fingerprint";
}
// CCTVFootage Class
CCTVFootage::CCTVFootage(int id, string description, string cameraLocation,
                         string footageDescription, bool suspiciousActivity)
    : Evidence(id, description) {
    this->cameraLocation = cameraLocation;
    this->footageDescription = footageDescription;
    this->suspiciousActivity = suspiciousActivity;
}
string CCTVFootage::analyze() const {
    if (suspiciousActivity)
        return "Suspicious activity recorded by camera at " + cameraLocation +
               ". Details: " + footageDescription;

    return "No suspicious activity found in the footage.";
}
string CCTVFootage::getType() const {
    return "CCTV Footage";
}
// DocumentEvidence Class
DocumentEvidence::DocumentEvidence(int id, string description,
                                   string documentName, string documentContent,
                                   bool relevant)
    : Evidence(id, description) {
    this->documentName = documentName;
    this->documentContent = documentContent;
    this->relevant = relevant;
}
string DocumentEvidence::analyze() const {
    if (relevant)
        return "Relevant information found in " + documentName +
               ": " + documentContent;

    return "No useful information found in " + documentName + ".";
}
string DocumentEvidence::getType() const {
    return "Document";
}
// Case Class
Case::Case(string title, string description) {
    caseTitle = title;
    caseDescription = description;
}
void Case::addSuspect(const Suspect& suspect) {
    suspects.push_back(suspect);
}
void Case::addWitness(const Witness& witness) {
    witnesses.push_back(witness);
}
void Case::addEvidence(shared_ptr<Evidence> evidence) {
    evidenceList.push_back(evidence);
}
string Case::getCaseTitle() const {
    return caseTitle;
}
string Case::getCaseDescription() const {
    return caseDescription;
}
const vector<Suspect>& Case::getSuspects() const {
    return suspects;
}
const vector<Witness>& Case::getWitnesses() const {
    return witnesses;
}
const vector<shared_ptr<Evidence>>& Case::getEvidence() const {
    return evidenceList;
}
// Interrogation Class
string Interrogation::interrogate(const Suspect& suspect) {
    string record = "Suspect: " + suspect.getName() +
                    "\nMotive: " + suspect.getMotive() +
                    "\nAlibi: " + suspect.getAlibi();

    addRecord(record);
    return record;
}
void Interrogation::addRecord(const string& record) {
    interrogationRecords.push_back(record);
}
const vector<string>& Interrogation::getRecords() const {
    return interrogationRecords;
}
// ScoreManager Class
ScoreManager::ScoreManager() {
    score = 0;
}
void ScoreManager::addPoints(int points) {
    if (points > 0)
        score += points;
}
void ScoreManager::subtractPoints(int points) {
    if (points > 0) {
        score -= points;
        if (score < 0)
            score = 0;
    }
}
int ScoreManager::getScore() const {
    return score;
}
void ScoreManager::resetScore() {
    score = 0;
}
// SaveManager Class
bool SaveManager::saveProgress(int score, int stage, const string& fileName) {
    ofstream file(fileName);
    if (!file.is_open())
        return false;
    file << score << endl;
    file << stage << endl;
    file.close();
    return true;
}
bool SaveManager::loadProgress(int& score, int& stage, const string& fileName) {
    ifstream file(fileName);
    if (!file.is_open())
        return false;
    if (!(file >> score >> stage)) {
        file.close();
        return false;
    }
    file.close();
    return true;
}
// GameManager Class
GameManager::GameManager()
    : detective(1, "Adam", 35, 4),
      currentCase("The Mystery of the Missing Diamond",
                  "A valuable diamond disappeared from the manager's office.") {
    gameFinished = false;
    currentCase.addSuspect(
        Suspect(101, "John", 40, "Manager",
                "Financial problems",
                "He said he was in his office.", false)
    );
    currentCase.addSuspect(
        Suspect(102, "David", 32, "Security Guard",
                "Wanted revenge",
                "He said he was checking the main entrance.", true)
    );
    currentCase.addSuspect(
        Suspect(103, "Sarah", 28, "Secretary",
                "Wanted to sell the diamond",
                "She said she had left the building.", false)
    );
    currentCase.addWitness(
        Witness(201, "Michael", 45,
                "I saw someone near the office.")
    );
    currentCase.addWitness(
        Witness(202, "Emma", 30,
                "I heard a strange sound near the office.")
    );
    currentCase.addEvidence(
        make_shared<Fingerprint>(
            301, "A fingerprint was found on the office door.",
            "Office Door", true
        )
    );
    currentCase.addEvidence(
        make_shared<CCTVFootage>(
            302, "Security camera recording.",
            "Main Entrance",
            "A person entered the building during the night.",
            true
        )
    );
    currentCase.addEvidence(
        make_shared<DocumentEvidence>(
            303, "A financial document was found.",
            "Financial Report",
            "An unusual payment was recorded.",
            true
        )
    );
}
const Detective& GameManager::getDetective() const {
    return detective;
}
const Case& GameManager::getCase() const {
    return currentCase;
}
string GameManager::interrogateSuspect(int suspectIndex) {
    const vector<Suspect>& suspects = currentCase.getSuspects();
    if (suspectIndex < 0 || suspectIndex >= static_cast<int>(suspects.size()))
        return "Invalid suspect number.";
    return interrogation.interrogate(suspects[suspectIndex]);
}
vector<string> GameManager::analyzeEvidence() {
    vector<string> results;
    const vector<shared_ptr<Evidence>>& evidence = currentCase.getEvidence();
    for (size_t i = 0; i < evidence.size(); i++) {
        results.push_back(evidence[i]->analyze());
    }
    return results;
}
bool GameManager::submitVerdict(int suspectIndex) {
    const vector<Suspect>& suspects = currentCase.getSuspects();
    if (gameFinished || suspectIndex < 0 ||
        suspectIndex >= static_cast<int>(suspects.size()))
        return false;
    gameFinished = true;
    if (suspects[suspectIndex].checkGuilt()) {
        scoreManager.addPoints(100);
        return true;
    }
    scoreManager.subtractPoints(20);
    return false;
}
int GameManager::getScore() const {
    return scoreManager.getScore();
}
bool GameManager::saveGame(int stage, const string& fileName) {
    return saveManager.saveProgress(getScore(), stage, fileName);
}
bool GameManager::loadGame(int& stage, const string& fileName) {
    int savedScore = 0;
    if (!saveManager.loadProgress(savedScore, stage, fileName))
        return false;
    scoreManager.resetScore();
    scoreManager.addPoints(savedScore);
    return true;
}
bool GameManager::isGameFinished() const {
    return gameFinished;
}