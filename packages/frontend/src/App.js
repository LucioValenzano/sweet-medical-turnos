import { Routes, Route, Navigate } from "react-router-dom";

import Perfil from "./frontend-medico/pages/perfil";
import Especialidades from "./frontend-medico/pages/especialidades";
import Practicas from "./frontend-medico/pages/practicas";
import Disponibilidades from "./frontend-medico/pages/disponibilidades";
import Sedes from "./frontend-medico/pages/sedes";
import Turnos from "./frontend-medico/pages/turnos";

function App() {
  console.log("APP CON ROUTES");
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/perfil" replace />} />

      <Route path="/perfil" element={<Perfil />} />
      <Route path="/especialidades" element={<Especialidades />} />
      <Route path="/practicas" element={<Practicas />} />
      <Route path="/disponibilidades" element={<Disponibilidades />} />
      <Route path="/sedes" element={<Sedes />} />
      <Route path="/turnos" element={<Turnos />} />

      <Route path="*" element={<Navigate to="/perfil" replace />} />
    </Routes>
  );
}

export default App;