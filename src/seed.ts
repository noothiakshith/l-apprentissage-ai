import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { ModuleContent } from './types';
import { handleFirestoreError, OperationType } from './services/db';

const fixedModules: ModuleContent[] = [
  {
    id: 1,
    title: "Les Salutations (Greetings)",
    lessons: [
      { id: "1-1", title: "Bonjour & Salut", type: "vocabulary", content: "### Greetings in French\n\n* **Bonjour**: Hello / Good morning (Formal)\n* **Salut**: Hi / Bye (Informal)\n* **Bonsoir**: Good evening\n* **Bonne nuit**: Good night\n\nTry saying these out loud!" },
      { id: "1-2", title: "Comment ça va ?", type: "grammar", content: "### Asking how someone is\n\n* **Comment ça va ?**: How is it going?\n* **Ça va bien, merci.**: It's going well, thank you.\n* **Et toi ?**: And you? (Informal)\n* **Et vous ?**: And you? (Formal)" }
    ],
    exercises: [
      { id: "e1-1", question: "How do you say 'Hello' formally?", type: "mcq", options: ["Salut", "Bonjour", "Bonne nuit"], correctAnswer: "Bonjour", explanation: "Bonjour is the standard formal greeting." }
    ],
    quiz: {
      questions: [
        { id: "q1-1", question: "Translate 'Good evening'", type: "mcq", options: ["Bonjour", "Bonsoir", "Salut"], correctAnswer: "Bonsoir" },
        { id: "q1-2", question: "What is the informal way to say 'Hi'?", type: "mcq", options: ["Bonjour", "Salut", "Bonne nuit"], correctAnswer: "Salut" }
      ]
    }
  },
  {
    id: 2,
    title: "Les Nombres (Numbers)",
    lessons: [
      { id: "2-1", title: "0 to 10", type: "vocabulary", content: "### Numbers 0-10\n\n0: zéro\n1: un\n2: deux\n3: trois\n4: quatre\n5: cinq\n6: six\n7: sept\n8: huit\n9: neuf\n10: dix" }
    ],
    exercises: [
      { id: "e2-1", question: "What is 'three' in French?", type: "mcq", options: ["Deux", "Trois", "Quatre"], correctAnswer: "Trois", explanation: "Trois is 3." }
    ],
    quiz: {
      questions: [
        { id: "q2-1", question: "What is 'sept'?", type: "mcq", options: ["6", "7", "8"], correctAnswer: "7" }
      ]
    }
  },
  {
    id: 3,
    title: "Les Couleurs (Colors)",
    lessons: [
      { id: "3-1", title: "Les couleurs de base", type: "vocabulary", content: "### Basic Colors in French\n\n* **Rouge**: Red\n* **Bleu**: Blue\n* **Vert**: Green\n* **Jaune**: Yellow\n* **Noir**: Black\n* **Blanc**: White\n* **Orange**: Orange\n* **Rose**: Pink" }
    ],
    exercises: [
      { id: "e3-1", question: "Quelle est la couleur du ciel ?", type: "mcq", options: ["Rouge", "Bleu", "Vert"], correctAnswer: "Bleu", explanation: "Le ciel est bleu." }
    ],
    quiz: {
      questions: [
        { id: "q3-1", question: "Translate 'Yellow'", type: "mcq", options: ["Jaune", "Vert", "Rouge"], correctAnswer: "Jaune" },
        { id: "q3-2", question: "What is 'Noir'?", type: "mcq", options: ["White", "Black", "Red"], correctAnswer: "Black" }
      ]
    }
  },
  {
    id: 4,
    title: "La Famille (Family)",
    lessons: [
      { id: "4-1", title: "Les membres de la famille", type: "vocabulary", content: "### Family Members\n\n* **Le père**: The father\n* **La mère**: The mother\n* **Le frère**: The brother\n* **La sœur**: The sister\n* **Le fils**: The son\n* **La fille**: The daughter\n* **Le grand-père**: The grandfather\n* **La grand-mère**: The grandmother" }
    ],
    exercises: [
      { id: "e4-1", question: "Who is 'la mère'?", type: "mcq", options: ["The mother", "The father", "The sister"], correctAnswer: "The mother", explanation: "La mère is the mother." }
    ],
    quiz: {
      questions: [
        { id: "q4-1", question: "Translate 'Brother'", type: "mcq", options: ["Sœur", "Frère", "Père"], correctAnswer: "Frère" }
      ]
    }
  },
  {
    id: 5,
    title: "Les Jours de la semaine (Days of the week)",
    lessons: [
      { id: "5-1", title: "Les sept jours", type: "vocabulary", content: "### Days of the Week\n\n* **Lundi**: Monday\n* **Mardi**: Tuesday\n* **Mercredi**: Wednesday\n* **Jeudi**: Thursday\n* **Vendredi**: Friday\n* **Samedi**: Saturday\n* **Dimanche**: Sunday" }
    ],
    exercises: [
      { id: "e5-1", question: "Quel jour vient après Lundi ?", type: "mcq", options: ["Mardi", "Mercredi", "Dimanche"], correctAnswer: "Mardi", explanation: "Mardi follows Lundi." }
    ],
    quiz: {
      questions: [
        { id: "q5-1", question: "What is 'Saturday' in French?", type: "mcq", options: ["Vendredi", "Samedi", "Dimanche"], correctAnswer: "Samedi" }
      ]
    }
  }
];

export const seedModules = async () => {
  for (const module of fixedModules) {
    const docRef = doc(db, 'modules', module.id.toString());
    try {
      const snap = await getDoc(docRef);
      if (!snap.exists()) {
        await setDoc(docRef, module);
        console.log(`Seeded module ${module.id}`);
      }
    } catch (error) {
      // If it's a permission error, it's likely because the user is not an admin or not logged in yet.
      // We can log it but don't necessarily need to crash the app if modules already exist.
      console.warn(`Could not seed module ${module.id}:`, error);
    }
  }
};
