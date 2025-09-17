import db from './connection';

export interface Article {
    id: string;
    site: string;
    title: string;
    summary: string;
    link: string;
    updated: Date;
}

const getAllArticles = async() : Promise<Array<any>> => {
    const result = await db.query(
        `SELECT * FROM news ORDER BY updated DESC`
    );
    return Promise.resolve(result.rows);
};

export default { getAllArticles };