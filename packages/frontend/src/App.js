import { Routes, Route, Navigate } from "react-router-dom";

import Perfil from "./frontend-medico/pages/perfil";
import Especialidades from "./frontend-medico/pages/especialidades";
import Practicas from "./frontend-medico/pages/practicas";
import Disponibilidades from "./frontend-medico/pages/disponibilidades";
import Sedes from "./frontend-medico/pages/sedes";
import Turnos from "./frontend-medico/pages/turnos";
import Notificaciones from "./frontend-medico/pages/notificaciones";
import GestionTurnosPage from "./features/pacientes/pages/GestionTurnosPage";

import Login from "./frontend-admin/pages/login";
import RegistroPaciente from "./frontend-admin/pages/registroPaciente";
import AltaMedico from "./frontend-admin/pages/altaMedico";
import AdminRoute from "./frontend-admin/components/adminRoute";
import React from "react";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<RegistroPaciente />} />

      <Route
        path="/admin/alta-medico"
        element={
          <AdminRoute>
            <AltaMedico />
          </AdminRoute>
        }
      />

      <Route path="/" element={<Navigate to="/perfil" replace />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/especialidades" element={<Especialidades />} />
      <Route path="/practicas" element={<Practicas />} />
      <Route path="/disponibilidades" element={<Disponibilidades />} />
      <Route path="/sedes" element={<Sedes />} />
      <Route path="/turnos" element={<Turnos />} />

      <Route path="/notificaciones" element={<Notificaciones />} />

      <Route path="*" element={<Navigate to="/perfil" replace />} />

      <Route path="/paciente/turnos" element={<GestionTurnosPage />} />
    </Routes>
  );
}

export default App;
