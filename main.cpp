#include "project.h"
int main() {
    GameManager game;
    int choice;
    cout << "===== THE LAST CLUE =====" << endl;
    cout << "Welcome, Detective " << game.getDetective().getName() << endl;
    do {
        cout << "\n1. View Case Information" << endl;
        cout << "2. View Suspects" << endl;
        cout << "3. View Witnesses" << endl;
        cout << "4. Interrogate Suspect" << endl;
        cout << "5. Analyze Evidence" << endl;
        cout << "6. Submit Verdict" << endl;
        cout << "7. Save Game" << endl;
        cout << "0. Exit" << endl;
        cout << "Choose: ";
        cin >> choice;
        switch (choice) {
        case 1:
            cout << "\n" << game.getCase().getCaseTitle() << endl;
            cout << game.getCase().getCaseDescription() << endl;
            break;
        case 2:
            for (const auto& suspect : game.getCase().getSuspects())
                cout << "\n" << suspect.displayInfo() << endl;
            break;
        case 3:
            for (const auto& witness : game.getCase().getWitnesses())
                cout << "\n" << witness.displayInfo() << endl;
            break;
        case 4: {
            int index;
            cout << "Enter suspect number (1-3): ";
            cin >> index;
            cout << game.interrogateSuspect(index - 1) << endl;
            break;
        }
        case 5:
            for (const string& result : game.analyzeEvidence())
                cout << result << endl;
            break;
        case 6: {
            int index;
            cout << "Who is guilty? (1-3): ";
            cin >> index;
            if (game.submitVerdict(index - 1))
                cout << "Correct! Case solved!" << endl;
            else
                cout << "Wrong answer or invalid choice!" << endl;
            cout << "Score: " << game.getScore() << endl;
            break;
        }
        case 7:
            if (game.saveGame(1, "save.txt"))
                cout << "Game saved successfully!" << endl;
            else
                cout << "Saving failed!" << endl;
            break;
        case 8: {
            int stage = 1;
            if (game.loadGame(stage, "save.txt"))
                cout << "Game loaded successfully!" << endl;
            else
                cout << "No saved game found!" << endl;
            cout << "Score: " << game.getScore() << endl;
    break;
}
        case 0:
            cout << "Thanks for playing!" << endl;
            break;
        default:
            cout << "Invalid choice!" << endl;
        }
    } while (choice != 0 && !game.isGameFinished());
    return 0;
}
