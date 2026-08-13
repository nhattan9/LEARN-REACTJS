import { Link, NavLink, Route, Routes } from 'react-router-dom';
// import './App.css';
import AlbumFeature from './features/Album';
import TodoFeature from './features/Todo';

function App() {
  return (
    <div className="App">
      Home Page
      {/* <p><Link to={'/todos'}>Todos</Link></p>
      <p><Link to={'/albums'}>Album</Link></p> */}
      <p>
        <NavLink to={'/todos'}>Todos</NavLink>
      </p>
      <p>
        <NavLink to={'/albums'}>Album</NavLink>
      </p>
      <Routes>
        <Route path="/todos" Component={TodoFeature} />
        <Route path="/albums" Component={AlbumFeature} />
      </Routes>
      Footer
    </div>
  );
}

export default App;
