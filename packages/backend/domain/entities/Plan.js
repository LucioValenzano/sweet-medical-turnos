class Plan {
    constructor(nombre){
        this.id = ""; // supongo que se genera un valor unico
        this.nombre = nombre;
        this.coberturasEspecialidad = [];
        this.coberturasPractica = [];
    }

    obtenerCobertura(x){
        let cobertura;
        if(x instanceof Especialidad){
            cobertura = this.coberturasEspecialidad.find((c) => c.especialidad.id === x.id);
        }else if(x instanceof Practica){
            cobertura = this.coberturasPractica.find((c) => c.practica.id === x.id);
        }
        return cobertura ? cobertura.nivel : null;
    }
}