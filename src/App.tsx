import { Outlet } from 'react-router-dom';

function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-neutral-950 text-white">
      <Outlet />
    </main>
  );
}

export default App;
