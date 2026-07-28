package com.watchdog.agent.collector;

import com.watchdog.common.model.ServerMetric;
import oshi.SystemInfo;
import oshi.hardware.CentralProcessor;
import oshi.hardware.GlobalMemory;
import oshi.hardware.HardwareAbstractionLayer;
import oshi.hardware.NetworkIF;
import oshi.software.os.OSFileStore;
import oshi.software.os.OperatingSystem;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * 主机 CPU/内存/磁盘等指标采集。
 */
public class ServerCollector {

    private final SystemInfo systemInfo = new SystemInfo();
    private long[] prevTicks;

    public ServerMetric collect() {
        HardwareAbstractionLayer hw = systemInfo.getHardware();
        OperatingSystem os = systemInfo.getOperatingSystem();
        CentralProcessor processor = hw.getProcessor();
        if (prevTicks == null) {
            prevTicks = processor.getSystemCpuLoadTicks();
            try {
                TimeUnit.MILLISECONDS.sleep(300);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
        double cpu = processor.getSystemCpuLoadBetweenTicks(prevTicks) * 100;
        prevTicks = processor.getSystemCpuLoadTicks();

        GlobalMemory memory = hw.getMemory();
        long total = memory.getTotal();
        long available = memory.getAvailable();
        long used = total - available;
        double memUsage = total > 0 ? used * 100.0 / total : 0;

        double[] load = processor.getSystemLoadAverage(3);

        List<ServerMetric.DiskMetric> disks = new ArrayList<>();
        for (OSFileStore store : os.getFileSystem().getFileStores()) {
            long t = store.getTotalSpace();
            long u = t - store.getUsableSpace();
            disks.add(ServerMetric.DiskMetric.builder()
                    .name(store.getName())
                    .mount(store.getMount())
                    .totalBytes(t)
                    .usedBytes(u)
                    .usagePercent(t > 0 ? round(u * 100.0 / t) : 0)
                    .build());
        }

        List<ServerMetric.NetworkMetric> networks = new ArrayList<>();
        for (NetworkIF nif : hw.getNetworkIFs()) {
            nif.updateAttributes();
            String ipv4 = nif.getIPv4addr() != null && nif.getIPv4addr().length > 0
                    ? nif.getIPv4addr()[0] : null;
            networks.add(ServerMetric.NetworkMetric.builder()
                    .name(nif.getName())
                    .mac(nif.getMacaddr())
                    .ipv4(ipv4)
                    .bytesRecv(nif.getBytesRecv())
                    .bytesSent(nif.getBytesSent())
                    .build());
        }

        return ServerMetric.builder()
                .osName(os.toString())
                .osArch(System.getProperty("os.arch"))
                .cpuCores(processor.getLogicalProcessorCount())
                .cpuUsagePercent(round(cpu))
                .load1(load.length > 0 && load[0] >= 0 ? round(load[0]) : null)
                .load5(load.length > 1 && load[1] >= 0 ? round(load[1]) : null)
                .load15(load.length > 2 && load[2] >= 0 ? round(load[2]) : null)
                .memoryTotalBytes(total)
                .memoryUsedBytes(used)
                .memoryUsagePercent(round(memUsage))
                .swapTotalBytes(memory.getVirtualMemory().getSwapTotal())
                .swapUsedBytes(memory.getVirtualMemory().getSwapUsed())
                .disks(disks)
                .networks(networks)
                .build();
    }

    private double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
