package com.watchdog.client.collector;

import com.watchdog.common.model.JvmMetric;

import java.lang.management.ClassLoadingMXBean;
import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;
import java.lang.management.RuntimeMXBean;
import java.lang.management.ThreadMXBean;
import java.util.List;

/**
 * 采集当前 JVM 运行时指标。
 */
public class JvmCollector {

    public JvmMetric collect() {
        MemoryMXBean memory = ManagementFactory.getMemoryMXBean();
        MemoryUsage heap = memory.getHeapMemoryUsage();
        MemoryUsage nonHeap = memory.getNonHeapMemoryUsage();
        ThreadMXBean thread = ManagementFactory.getThreadMXBean();
        ClassLoadingMXBean classes = ManagementFactory.getClassLoadingMXBean();
        RuntimeMXBean runtime = ManagementFactory.getRuntimeMXBean();
        List<GarbageCollectorMXBean> gcs = ManagementFactory.getGarbageCollectorMXBeans();
        long gcCount = 0;
        long gcTime = 0;
        for (GarbageCollectorMXBean gc : gcs) {
            long c = gc.getCollectionCount();
            long t = gc.getCollectionTime();
            if (c > 0) {
                gcCount += c;
            }
            if (t > 0) {
                gcTime += t;
            }
        }
        double heapUsage = heap.getMax() > 0
                ? (heap.getUsed() * 100.0 / heap.getMax())
                : 0;
        return JvmMetric.builder()
                .javaVersion(System.getProperty("java.version"))
                .jvmName(runtime.getVmName())
                .heapUsedBytes(heap.getUsed())
                .heapMaxBytes(heap.getMax())
                .heapUsagePercent(round(heapUsage))
                .nonHeapUsedBytes(nonHeap.getUsed())
                .nonHeapMaxBytes(nonHeap.getMax())
                .threadCount(thread.getThreadCount())
                .peakThreadCount(thread.getPeakThreadCount())
                .daemonThreadCount(thread.getDaemonThreadCount())
                .loadedClassCount((long) classes.getLoadedClassCount())
                .unloadClassCount(classes.getUnloadedClassCount())
                .gcCount(gcCount)
                .gcTimeMs(gcTime)
                .uptimeMs(runtime.getUptime())
                .build();
    }

    private double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
