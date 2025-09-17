export interface GitlabJobStatus {
    id: number;
    name: string;
    status: string;
    finished_at: Date;
}

export interface GitlabProject {
    id: number;
    name: string;
    last_activity_at: Date;
    jobs: Array<GitlabJobStatus>;
}

const server = process.env.GITLAB_SERVER;
const headers = new Headers({
    'Content-Type': 'application/json',
    'Private-Token': process.env.GITLAB_TOKEN || ''
});

const getGitlabStatus = async(): Promise<Array<GitlabProject>> => {
    const project_response = await fetch(server + '/api/v4/projects', {
        headers: headers
    });
    const project_data = await project_response.json();

    let projects: GitlabProject[] = [];
    (project_data as any[]).forEach((project) => {
        projects.push({
            id: Number(project.id),
            name: project.name,
            last_activity_at: new Date(project.last_activity_at),
            jobs: []
        });
    });

    for (let project of projects) {
        const pipeline_url = server + '/api/v4/projects/' + project.id + '/pipelines';
        const pipeline_response = await fetch(pipeline_url, {
            headers: headers
        });
        const pipeline_data: any = await pipeline_response.json();
        const pipeline_id = pipeline_data[0].id;

        const jobs_url = server + '/api/v4/projects/' + project.id + '/pipelines/' + pipeline_id + '/jobs';
        const jobs_response = await fetch(jobs_url, {
            headers: headers
        });
        const jobs_data = await jobs_response.json();
        (jobs_data as any[]).forEach((job) => {
            project.jobs.push({
                id: Number(job.id),
                name: job.name,
                status: job.status,
                finished_at: new Date(job.finished_at)
            });
        });
    }

    return projects;
}

export default { getGitlabStatus };