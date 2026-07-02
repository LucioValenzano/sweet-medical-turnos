import { Routes, Route, Navigate } from "react-router-dom";

import Perfil from "./frontend-medico/pages/perfil";
import Especialidades from "./frontend-medico/pages/especialidades";
import Practicas from "./frontend-medico/pages/practicas";
import Disponibilidades from "./frontend-medico/pages/disponibilidades";
import Sedes from "./frontend-medico/pages/sedes";
import Turnos from "./frontend-medico/pages/turnos";
import Notificaciones from "./frontend-medico/pages/notificaciones";
import Login from "./frontend-admin/pages/login";
import RegistroPaciente from "./frontend-admin/pages/registroPaciente";
import AltaMedico from "./frontend-admin/pages/altaMedico";
import GestionPacientes from "./frontend-admin/pages/gestionPacientes";
import GestionMedicos from "./frontend-admin/pages/gestionMedicos";
import TurnosReservados from "./frontend-admin/pages/turnosReservados";
import GestionObrasSociales from "./frontend-admin/pages/gestionObrasSociales";
import GestionPlanes from "./frontend-admin/pages/gestionPlanes";
import GeneracionTurnos from "./frontend-admin/pages/generacionTurnos";
import AdminRoute from "./frontend-admin/components/adminRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./frontend-home/pages/home";
import BusquedaTurnos from "./frontend-paciente/pages/busqueda";
import Carrito from "./frontend-paciente/pages/carrito";
import PerfilPaciente from "./frontend-paciente/pages/perfil";
import NoticacionesPaciente from "./frontend-paciente/pages/notificaciones";
import GestionTurnosPaciente from "./frontend-paciente/pages/GestionTurnosPage";
import { CarritoProvider } from "./frontend-paciente/components/carritoContext";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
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

      <Route
        path="/admin/generar-turnos"
        element={
          <AdminRoute>
            <GeneracionTurnos />
          </AdminRoute>
        }
      />

      <Route path="/admin" element={<Navigate to="/admin/pacientes" replace />} />

      <Route
        path="/perfil"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Perfil />
          </ProtectedRoute>
        }
      />
      <Route
        path="/especialidades"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Especialidades />
          </ProtectedRoute>
        }
      />
      <Route
        path="/practicas"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Practicas />
          </ProtectedRoute>
        }
      />
      <Route
        path="/disponibilidades"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Disponibilidades />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sedes"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Sedes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/turnos"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Turnos />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notificaciones"
        element={
          <ProtectedRoute roles={["medico"]}>
            <Notificaciones />
          </ProtectedRoute>
        }
      />

      <Route
        path="/paciente/*"
        element={
          <ProtectedRoute roles={["paciente"]}>
            <CarritoProvider>
              <Routes>
                <Route path="perfil" element={<PerfilPaciente />} />
                <Route path="busqueda" element={<BusquedaTurnos />} />
                <Route path="carrito" element={<Carrito />} />
                <Route path="notificaciones" element={<NoticacionesPaciente />} />
                <Route path="mis-turnos" element={<GestionTurnosPaciente />} />
              </Routes>
            </CarritoProvider>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
