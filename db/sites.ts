import db from './connection';

export interface Site {
    id?: number;
    name: string;
    categoryId: number;
    categoryName?: string;
    url: string;
    feedUrl?: string;
    hasIcon?: boolean;
}

export interface Icon {
    icon: Buffer;
    icontype: string;
}

export interface Category {
    id?: number;
    name: string;
}

const getAllSites = async() : Promise<Array<any>> => {
    const result = await db.query(
        `SELECT
           sites.id,
           sites.name,
           sites.category as categoryId,
           cat.name as categoryName,
           sites.url,
           sites.feedurl as feedUrl,
		   (sites.icon <> '') as hasIcon
         FROM sites
         LEFT OUTER JOIN categories cat on sites.category = cat.id
         ORDER BY sites.id`
    );
    return Promise.resolve(result.rows);
};

const getSite = async(id: number) : Promise<Site | undefined> => {
    const result = await db.query(
        `SELECT
           sites.id,
           sites.name,
           sites.category as categoryId,
           cat.name as categoryName,
           sites.url,
           sites.feedurl as feedUrl,
           (sites.icon <> '') as hasIcon
         FROM sites
         LEFT OUTER JOIN categories cat on sites.category = cat.id
         WHERE sites.id = $1`
         ,[id]
    );
    if (result.rows.length === 0) {
        return Promise.resolve(undefined);
    }
    return Promise.resolve(result.rows[0]);
};

const getIcon = async(id: number) : Promise<Icon | undefined>  => {
    const result = await db.query(
        'SELECT icon, icontype from sites where id = $1', [id]
    );
    if (result.rows.length === 0) {
        return Promise.resolve(undefined);
    }
    return Promise.resolve(result.rows[0]);
};

const setIcon = async(id: number, icon: Buffer, type: string) : Promise<number | null> => {
    const result = await db.query(
        `UPDATE sites SET icon = $1, icontype = $2 WHERE id = $3`,
        [icon, type, id]
    );
    return Promise.resolve(result.rowCount);
};

const insertSite = async (s: Site) : Promise<number | null> => {
    const result = await db.query(
        `INSERT INTO sites (
         name,
         category,
         url,
         feedurl
        ) VALUES (
         $1,
         $2,
         $3,
         $4
        ) RETURNING id`,
        [s.name, s.categoryId, s.url, s.feedUrl]
    );
    return Promise.resolve(result.rows[0].id);
};

const updateSite = async (s: Site) : Promise<number | null> => {
    const result = await db.query(
        `UPDATE sites SET
            name=$2,
            category=$3,
            url=$4,
            feedurl=$5
        WHERE id=$1`,
        [s.id, s.name, s.categoryId, s.url, s.feedUrl]
    );
    return Promise.resolve(result.rowCount);
};

const deleteSite = async (sid: number) : Promise<number | null> => {
    const result = await db.query(
        'DELETE FROM sites WHERE id=$1',
        [sid]
    );
    return Promise.resolve(result.rowCount);
};

const getAllCategories = async() : Promise<Array<Category>> => {
    const result = await db.query(
        `SELECT * FROM categories ORDER BY id`
    );
    return Promise.resolve(result.rows);
};

const getCategory = async(id: number) : Promise<Category | undefined> => {
    const result = await db.query(
        'SELECT * FROM categories WHERE id = $1', [id]
    );
    if (result.rows.length === 0) {
        return Promise.resolve(undefined);
    }
    return Promise.resolve(result.rows[0]);
};

const insertCategory = async (c: Category) : Promise<number | null> => {
    const result = await db.query(
                    `INSERT INTO categories (
                        name
                    ) VALUES (
                        $1
                    ) RETURNING id`,
                    [c.name]
    );
    return Promise.resolve(result.rows[0].id);
};

const updateCategory = async (c: Category) : Promise<number | null> => {
    const result = await db.query(
        `UPDATE categories SET
            name=$2
        WHERE id=$1`,
        [c.id, c.name]
    );
    return Promise.resolve(result.rowCount);
};

const deleteCategory = async (cid: number) : Promise<number | null> => {
    const sites = await db.query("SELECT COUNT(*) FROM sites where category = $1", [cid]);
    if (sites.rows[0].count > 0) {
        throw new Error('Cannot delete a category with sites.');
    }
    const result = await db.query(
        'DELETE FROM categories WHERE id=$1',
        [cid]
    );
    return Promise.resolve(result.rowCount);
};

export default { getAllSites,
                 getSite, 
                 insertSite, 
                 updateSite, 
                 deleteSite, 
                 getIcon, 
                 setIcon, 
                 getAllCategories, 
                 getCategory,
                 insertCategory, 
                 updateCategory, 
                 deleteCategory };