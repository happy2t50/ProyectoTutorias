class User {
    constructor(id, username, password, tipoUsuario) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.tipoUsuario = tipoUsuario; // 'estudiante', 'tutor', 'docente', 'encargado_criterio'
    }

    static create(username, password, tipoUsuario) {
        if (!username || !password || !tipoUsuario) {
            throw new Error('Username, password y tipo de usuario son requeridos');
        }

        const validTypes = ['estudiante', 'tutor', 'docente', 'encargado_criterio'];
        if (!validTypes.includes(tipoUsuario)) {
            throw new Error('Tipo de usuario inválido');
        }

        return new User(null, username, password, tipoUsuario);
    }

    isEstudiante() {
        return this.tipoUsuario === 'estudiante';
    }

    isTutor() {
        return this.tipoUsuario === 'tutor';
    }

    isDocente() {
        return this.tipoUsuario === 'docente';
    }

    isEncargadoCriterio() {
        return this.tipoUsuario === 'encargado_criterio';
    }
}

module.exports = User;

