import db from './connection';

export interface Admin {
    id?: number;
    username: string;
    pwhash: string;
}

const getAdmin = async(name: string) : Promise<Admin | undefined>  => {
    const result = await db.query(
        'SELECT * FROM admins WHERE username = $1', [name]
    );
    if (result.rows.length === 0) {
        return Promise.resolve(undefined);
    }
    return Promise.resolve(result.rows[0]);
};

const getAdminById = async(id: number) : Promise<Admin | undefined> => {
    const result = await db.query(
        'SELECT * FROM admins WHERE id = $1', [id]
    );
    if (result.rows.length === 0) {
        return Promise.resolve(undefined);
    }
    return Promise.resolve(result.rows[0]);
};

const getAllAdmins = async() : Promise<Array<Admin>> => {
    const result = await db.query('SELECT * FROM admins');
    return Promise.resolve(result.rows);
};

const insertNewAdmin = async (admin: Admin) : Promise<number | null> => {
    const result = await db.query(
        `INSERT INTO admins (
         username,
         pwhash
         ) VALUES (
         $1,
         $2
        )`, [admin.username, admin.pwhash]);
    return Promise.resolve(result.rowCount);
};

const updateAdmin = async (admin: Admin) : Promise<number | null> => {
    if (admin.id == null) {
        throw new Error('Updating an admin requires an id.');
    }
    const result = await db.query(
        `UPDATE admins SET
         username=$2,
         pwhash=$3
        WHERE id=$1`, [admin.id, admin.username, admin.pwhash]);
    return Promise.resolve(result.rowCount);
};

const deleteAdmin = async (id: number) : Promise<number | null> => {
    const result = await db.query(`DELETE FROM admins WHERE id = $1`, [id]);
    return Promise.resolve(result.rowCount);
};

const insertOrUpdateAdmin = async (admin: Admin) : Promise<number | null> => {
    const existingAdmin = await getAdmin(admin.username);
    if (existingAdmin) {
        admin.id = existingAdmin.id;
        return updateAdmin(admin);
    }
    return insertNewAdmin(admin);
};

export default { getAdmin, getAdminById, getAllAdmins, insertNewAdmin, updateAdmin, deleteAdmin, insertOrUpdateAdmin };