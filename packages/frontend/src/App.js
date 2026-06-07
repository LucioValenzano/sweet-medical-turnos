import { Routes, Route, Navigate } from "react-router-dom";

import Perfil from "./frontend-medico/pages/perfil";
import Especialidades from "./frontend-medico/pages/especialidades";
import Practicas from "./frontend-medico/pages/practicas";
import Disponibilidades from "./frontend-medico/pages/disponibilidades";
import Sedes from "./frontend-medico/pages/sedes";
import Turnos from "./frontend-medico/pages/turnos";
import Notificaciones from "./frontend-medico/pages/notificaciones";
import RoleSwitcherPage from "./components/RoleSwitcherPage";
import PerfilPaciente from "./frontend-paciente/pages/perfil";
import ReservarTurnosPaciente from "./frontend-paciente/pages/reservarTurnos";
import GestionTurnosPaciente from "./frontend-paciente/pages/GestionTurnosPage";
import RegistroManualPaciente from "./frontend-paciente/pages/registroManual";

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

      <Route path="/" element={<RoleSwitcherPage />} />
      <Route path="/roles" element={<RoleSwitcherPage />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/especialidades" element={<Especialidades />} />
      <Route path="/practicas" element={<Practicas />} />
      <Route path="/disponibilidades" element={<Disponibilidades />} />
      <Route path="/sedes" element={<Sedes />} />
      <Route path="/turnos" element={<Turnos />} />

      <Route path="/notificaciones" element={<Notificaciones />} />

      <Route path="/paciente" element={<Navigate to="/paciente/perfil" replace />} />
      <Route path="/paciente/perfil" element={<PerfilPaciente />} />
      <Route path="/paciente/reservar-turnos" element={<ReservarTurnosPaciente />} />
      <Route path="/paciente/turnos" element={<GestionTurnosPaciente />} />
      <Route path="/paciente/registro-manual" element={<RegistroManualPaciente />} />
      <Route path="/paciente/ayuda" element={<Navigate to="/roles" replace />} />

      <Route path="*" element={<Navigate to="/roles" replace />} />
    </Routes>
  );
}

export default App;
