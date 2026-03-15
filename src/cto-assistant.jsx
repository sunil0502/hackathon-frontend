import React from 'react';
import { useState, useEffect } from 'react'

function App() {
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  
  const styles = {
    main: {
      padding: '20px',
    },
    title: {
      color: '#5C6AC4'
    },
  };
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/photos');
        if (!response.ok) {
          throw new Error(`HTTP error: Status ${response.status}`);
        }
        const result = await response.json();
        setImages(result);
        console.log(result)
      } catch (err) {
        setImages(null);
      }
    };

    fetchData();
  }, []);
  
      
  const filteredImages = images.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );
  
  const sortedImages = [...filteredImages].sort((a, b) => {
    if (sortOrder === "asc") {
      return a.title.localeCompare(b.title);
    } else {
      return b.title.localeCompare(a.title);
    }
  });
  
  const perPage = 50;
  const start = (page - 1) * perPage;
  const currentPhotos = filteredImages.slice(start, start + perPage);
  const totalPages = Math.ceil(filteredImages.length / perPage);


  return (
    <div style={styles.main}>
      <h1 style={styles.title}>Hello, World!</h1>
      <div>
        <div>
          <input
            type="text"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          
          <select onChange={(e) => setSortOrder(e.target.value)}>
            <option value="asc">Title A-Z</option>
            <option value="desc">Title Z-A</option>
          </select>
        </div>
        <div>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>
  
          <span>
            Page {page} / {totalPages}
          </span>
  
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Thumbnail</th>
            </tr>
        </thead>
        <tbody>
          {currentPhotos.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>
                <img src={item.thumbnailUrl} alt={item.title} />
              </td>
            </tr>
          ))}
        </tbody>
        </table>
      </div>
    </div>
  )
}

export default App
