import { PrometheusConnectionOptions, PrometheusDriver } from 'prometheus-query';

export interface ServerStats {
    cpuBusy: number;
    memoryUsage: number;
    diskUsage: Array<diskStat>;
}

export interface diskStat {
    mountpoint: string;
    usage: number;
}

const getPrometheusConnection = (() => {
    return new PrometheusDriver({
        endpoint: process.env.PROMETHEUS_ENDPOINT || 'http://localhost:9090',
        baseURL: "/api/v1" // default value
    });
});

const getServerList = (async (): Promise<string[]> => {
    const prom = getPrometheusConnection();
    let q = 'node_uname_info{job="integrations/unix"}';
    let serverList: string[] = [];
    const result = await prom.instantQuery(q);
    result.result.forEach(vec => {
        let nodename = vec.metric.labels.nodename;
        serverList.push(String(nodename));
    });
    return serverList;
})

const getServerStats = (async (server: string): Promise<ServerStats> => {
    const prom = getPrometheusConnection();
    let stats: ServerStats = {
        cpuBusy: 0,
        memoryUsage: 0,
        diskUsage: [],
    };

    let q = '100 * (1 - avg(rate(node_cpu_seconds_total{mode="idle", instance="' + server + '"}[5m0s])))';
    let result = await prom.instantQuery(q);
    stats.cpuBusy = parseFloat(result.result[0].value.value);

    q = '100 * (1- (node_memory_MemAvailable_bytes{instance="' + server + '"} / node_memory_MemTotal_bytes{instance="' + server + '"}))';
    result = await prom.instantQuery(q);
    stats.memoryUsage = parseFloat(result.result[0].value.value);

    q = '100 * (1- (node_filesystem_free_bytes{instance="' + server + '", fstype!="tmpfs"} / node_filesystem_size_bytes{instance="' + server + '", fstype!="tmpfs"}))';
    result = await prom.instantQuery(q);
    result.result.forEach((disk) => {
        stats.diskUsage.push({
            mountpoint: disk.metric.labels.mountpoint,
            usage: parseFloat(disk.value.value),
        });
    })
    
    return stats;
});

export default { getServerList, getServerStats };