// App.jsx
import Chatbot from "./Chatbot"; 

function App() {
  return (
    // Tambahkan bg-neutral-900 (warna gelap) dan text-gray-100
    <div className="flex w-full h-screen bg-[#131314] text-gray-200 overflow-hidden">
      <Chatbot />
    </div>
  );
}

export default App;