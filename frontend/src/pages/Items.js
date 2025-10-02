import React, { useEffect, useState, useRef } from 'react';
import { useData } from '../state/DataContext';
import { RowComponent } from '../components/RowComponent';
import { List } from "react-window";
import useDebounce from '../hooks/useDebounce';

const PAGE_SIZE = 10;

function Items() {
  const { items, pagination, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const lastAbortSignal = useRef();


  useEffect(() => {
    if (lastAbortSignal.current) {
      lastAbortSignal.current.abort();
    }

    const abortController = new AbortController();
    lastAbortSignal.current = abortController;

    // Intentional bug: setState called after component unmount if request is slow
    fetchItems({ signal: abortController.signal, page, limit: PAGE_SIZE, search: debouncedSearch }).catch(console.error);

    // Clean‑up to avoid memory leak (candidate should implement)
    return () => {
      abortController.abort();
    };
  }, [fetchItems, page, debouncedSearch]);

  if (!items.length) return <p>Loading...</p>;

  return (
    <div>
      <input type="text" value={search} onChange={e => setSearch(e.target.value)} />
      <div style={{ height: '200px' }}>
        <List
          rowCount={items.length}
          rowHeight={18.5}
          rowProps={{ names: items }}
          rowComponent={RowComponent}
        />
      </div>

      <div>
        <button
          onClick={() => setPage(page - 1)}
          disabled={!pagination.hasPrev}
        >
          Previous
        </button>
        <span>Page {page} of {Math.ceil(pagination.total / PAGE_SIZE)}</span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={!pagination.hasNext}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Items;