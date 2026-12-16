import React, { createContext, useContext } from 'react';

const ListeningExamContext = createContext(null);

export function ListeningExamProvider({ value, children }) {
  return (
    <ListeningExamContext.Provider value={value}>
      {children}
    </ListeningExamContext.Provider>
  );
}

export function useListeningExam() {
  const exam = useContext(ListeningExamContext);
  if (!exam) {
    throw new Error('useListeningExam must be used inside ListeningExamProvider');
  }
  return exam;
}
