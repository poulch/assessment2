import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    hasNext: false,
    hasPrev: false,
    total: 0,
    page: 1,
    limit: 10
  });

  const fetchItems = useCallback(async ({signal, page, limit, search}) => {
    const res = await fetch(`http://localhost:4001/api/items?limit=${limit}&page=${page}&q=${search}`, { signal }); // Intentional bug: backend ignores limit
    const json = await res.json();
    if (!signal?.aborted) {
      setItems(json.items || json);
      setPagination({
        hasNext: json.hasNext || false,
        hasPrev: json.hasPrev || false,
        total: json.total || 0,
        page: json.page || page,
        limit: json.limit || limit
      });
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, pagination, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);