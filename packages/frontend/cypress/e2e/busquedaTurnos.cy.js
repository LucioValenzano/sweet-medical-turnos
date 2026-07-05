describe("Búsqueda de turnos", () => {
  it("Un paciente inicia sesión y busca turnos por especialidad", () => {

    // Home page, Inicio de sesión
    cy.visit("/");
    cy.contains("button", "Iniciar sesión").click();

    // Login
    cy.fixture("credentials").then(({ user, password }) => {
    cy.get('input[placeholder="Usuario"]').type(user);
    cy.get('input[placeholder="Contraseña"]').type(password);
    });

    cy.contains("button", "Ingresar").click();
    
    cy.url().should("include", "/paciente/perfil");

    // Buscar Turnos
    cy.visit("/paciente/busqueda");

     // Elegir Dermatologia como especialidad
    cy.contains("label", "Especialidad").parent().find("select").select("Dermatologia");

    // Seleccionar sede
    cy.get('select').eq(2).select('Clínica Centro');
    
    // Filtrar por fecha
    cy.get('input[type="date"]').eq(0).type('2026-07-06');
    cy.get('input[type="date"]').eq(1).type('2026-07-21');

    // Buscar los turnos
    cy.contains('button', 'Buscar').click();

    // Verificar que aparecieron resultados
    cy.contains("Preseleccionar", { timeout: 20000 })
      .should("be.visible"); 

    // Seleccionar el primer turno
    cy.get("button").contains("Preseleccionar").first().click();

    cy.contains('Turno agregado a la preselección.').should('be.visible');

    // Carrito
    cy.contains('Preseleccion').click();

    // Verificar que el turno está en el carrito
    cy.contains("Dermatologia").should("be.visible");

    // Confirmar la reserva
    cy.contains("button", "Confirmar turnos").click();

    // verificar redirección a Mis Turnos
    cy.url().should("include", "/paciente/mis-turnos");

    // Verificar que el turno aparece en Mis Turnos
    cy.contains("Dermatologia").should('be.visible');

  });
});