    import turnoService from "../services/turno.service.js";
    import { Errores } from "../domain/enums/Messages.js";

    class TurnoController {
    listar = (req, res) => {
        try {
            const turnos = turnoService.listarTurnos(req.query);
            res.json(turnos);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    };

    generarDisponibles = (req, res) => {
        try {
            const { medicoId, cantidadDias } = req.body;

            const resultado = turnoService.generarTurnosDisponiblesAsync(
                medicoId,
                cantidadDias,
            );

            res.status(202).json(resultado);
        } catch (error) {
        
            res.status(400).json({ error: error.message });
        }
    };

    regenerarPorCambioDisponibilidad = (req, res) => {
        try {
            const { medicoId, cantidadDias } = req.body;

            const resultado = turnoService.regenerarTurnosPorCambioDisponibilidadAsync(
                medicoId,
                cantidadDias,
            );

            res.status(202).json(resultado);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    };
    }

    export default new TurnoController();