import { Routes, Route, Navigate } from "react-router-dom";

import Perfil from "./frontend-medico/pages/perfil";
import Especialidades from "./frontend-medico/pages/especialidades";
import Practicas from "./frontend-medico/pages/practicas";
import Disponibilidades from "./frontend-medico/pages/disponibilidades";
import Sedes from "./frontend-medico/pages/sedes";
import Turnos from "./frontend-medico/pages/turnos";
import Notificaciones from "./frontend-medico/pages/notificaciones";
import RoleSwitcherPage from "./components/RoleSwitcherPage";

import Login from "./frontend-admin/pages/login";
import RegistroPaciente from "./frontend-admin/pages/registroPaciente";
import AltaMedico from "./frontend-admin/pages/altaMedico";
import GestionPacientes from "./frontend-admin/pages/gestionPacientes";
import GestionMedicos from "./frontend-admin/pages/gestionMedicos";
import TurnosReservados from "./frontend-admin/pages/turnosReservados";
import GestionObrasSociales from "./frontend-admin/pages/gestionObrasSociales";
import GestionPlanes from "./frontend-admin/pages/gestionPlanes";
import AdminRoute from "./frontend-admin/components/adminRoute";
import React from "react";

import BusquedaTurnos from "./frontend-paciente/pages/busqueda";
import Carrito from "./frontend-paciente/pages/carrito";
import PerfilPaciente from "./frontend-paciente/pages/perfil";
import NoticacionesPaciente from "./frontend-paciente/pages/notificaciones";
import GestionTurnosPaciente from "./frontend-paciente/pages/GestionTurnosPage";
import { CarritoProvider } from "./frontend-paciente/components/carritoContext";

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

      <Route
        path="/admin/pacientes"
        element={
          <AdminRoute>
            <GestionPacientes />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/medicos"
        element={
          <AdminRoute>
            <GestionMedicos />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/turnos"
        element={
          <AdminRoute>
            <TurnosReservados />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/obras-sociales"
        element={
          <AdminRoute>
            <GestionObrasSociales />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/planes"
        element={
          <AdminRoute>
            <GestionPlanes />
          </AdminRoute>
        }
      />

      <Route path="/admin" element={<Navigate to="/admin/pacientes" replace />} />

      <Route path="/" element={<RoleSwitcherPage />} />
      <Route path="/roles" element={<RoleSwitcherPage />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/especialidades" element={<Especialidades />} />
      <Route path="/practicas" element={<Practicas />} />
      <Route path="/disponibilidades" element={<Disponibilidades />} />
      <Route path="/sedes" element={<Sedes />} />
      <Route path="/turnos" element={<Turnos />} />

      <Route path="/notificaciones" element={<Notificaciones />} />

      <Route
      path="/paciente/*"
      element={
        <CarritoProvider>
          <Routes>
            <Route path="perfil" element={<PerfilPaciente />} />
            <Route path="busqueda" element={<BusquedaTurnos />} />
            <Route path="carrito" element={<Carrito />} />
            <Route path="notificaciones" element={<NoticacionesPaciente />} />
            <Route path="mis-turnos" element={<GestionTurnosPaciente />} />
            <Route path="ayuda" element={<Navigate to="/roles" replace />} />
          </Routes>
        </CarritoProvider>
      }
      />
      
      <Route path="/paciente/ayuda" element={<Navigate to="/roles" replace />} />

      <Route path="*" element={<Navigate to="/roles" replace />} />
    </Routes>
  );
}

export default App;
