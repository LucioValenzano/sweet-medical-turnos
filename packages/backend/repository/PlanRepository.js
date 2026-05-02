export class PlanRepository {
    constructor() {
        this.plans = {}
        this.nextId = 1
    }

    obtenerPorId(id) {
        const plan = this.plans[id] ?? null

        if (!plan) {
            return null
        }

        return plan
    }
}
