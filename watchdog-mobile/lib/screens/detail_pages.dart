// SPDX-License-Identifier: MIT
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class AppDetailPage extends StatelessWidget {
  final AppInfo app;
  const AppDetailPage({super.key, required this.app});

  @override
  Widget build(BuildContext context) {
    return _DetailScaffold(
      title: app.name,
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          MobileCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(child: Text(app.code, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.slate, fontFamily: 'monospace'))),
                    StatusBadge(status: app.status),
                  ],
                ),
                const SizedBox(height: 6),
                Text('${app.group} · ${app.env} · 负责人 ${app.owner}', style: const TextStyle(fontSize: 11, color: AppColors.slate500)),
                const SizedBox(height: 4),
                Text('${app.stack} · ${app.ip}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SectionTitle(title: 'JVM 运行状态'),
          const SizedBox(height: 8),
          MobileCard(
            child: Column(
              children: [
                InfoRow(label: '堆内存', value: app.jvm.heap),
                InfoRow(label: 'OldGen 使用率', value: app.jvm.oldGen, valueColor: _pctColor(app.jvm.oldGen)),
                InfoRow(label: 'Metaspace', value: app.jvm.metaspace),
                InfoRow(label: 'GC 次数 / 耗时', value: app.jvm.gc),
                InfoRow(label: '线程数', value: app.jvm.threads),
                InfoRow(label: '死锁', value: '${app.jvm.deadlocks}', valueColor: app.jvm.deadlocks > 0 ? AppColors.red : AppColors.emerald),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SectionTitle(title: '线程池'),
          const SizedBox(height: 8),
          MobileCard(
            child: Column(
              children: [
                InfoRow(label: '线程池名称', value: app.threadPool.name),
                InfoRow(label: '活跃 / 最大', value: '${app.threadPool.active} / ${app.threadPool.max}', valueColor: app.threadPool.active / app.threadPool.max > 0.8 ? AppColors.red : null),
                InfoRow(label: '队列等待', value: '${app.threadPool.queue}'),
                InfoRow(label: '拒绝次数', value: '${app.threadPool.rejected}', valueColor: app.threadPool.rejected > 0 ? AppColors.red : AppColors.emerald),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SectionTitle(title: '核心接口 (${app.apis.length})'),
          const SizedBox(height: 8),
          ...app.apis.map((api) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: MobileCard(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(api.method, style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: api.method == 'POST' ? AppColors.blue : AppColors.emerald)),
                          const SizedBox(width: 6),
                          Expanded(child: Text(api.url, style: const TextStyle(fontSize: 10, color: AppColors.slate, fontFamily: 'monospace'))),
                          StatusBadge(status: api.status),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Row(
                        children: [
                          Text('QPS ${api.qps}', style: const TextStyle(fontSize: 10, color: AppColors.slate500)),
                          const SizedBox(width: 12),
                          Text('P99 ${api.p99}', style: const TextStyle(fontSize: 10, color: AppColors.slate500)),
                          const SizedBox(width: 12),
                          Text('成功率 ${api.rate}', style: TextStyle(fontSize: 10, color: api.rate.startsWith('94') ? AppColors.red : AppColors.emerald)),
                        ],
                      ),
                    ],
                  ),
                ),
              )),
          const SizedBox(height: 14),
          SectionTitle(title: '依赖链路'),
          const SizedBox(height: 8),
          MobileCard(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: app.deps.map((dep) => Padding(
                padding: const EdgeInsets.symmetric(vertical: 5),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(Icons.arrow_forward, size: 12, color: AppColors.blue),
                    const SizedBox(width: 5),
                    Expanded(child: Text(dep, style: const TextStyle(fontSize: 11, color: AppColors.slate500))),
                  ],
                ),
              )).toList(),
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  Color _pctColor(String value) {
    final pct = double.tryParse(value.replaceAll('%', '')) ?? 0;
    return pct > 85 ? AppColors.red : pct > 70 ? AppColors.amber : AppColors.emerald;
  }
}

class TraceDetailPage extends StatelessWidget {
  final TraceInfo trace;
  const TraceDetailPage({super.key, required this.trace});

  @override
  Widget build(BuildContext context) {
    return _DetailScaffold(
      title: '链路追踪详情',
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          MobileCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    StatusBadge(status: trace.status),
                    const Spacer(),
                    Text('${trace.duration} ms', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.slate, fontFamily: 'monospace')),
                  ],
                ),
                const SizedBox(height: 8),
                Text(trace.api, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.slate, fontFamily: 'monospace')),
                const SizedBox(height: 4),
                Text('${trace.traceId} · ${trace.time}', style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SectionTitle(title: 'Span 瀑布图 (${trace.spans.length})'),
          const SizedBox(height: 8),
          MobileCard(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: trace.spans.map((span) {
                final color = span.status == 'ERROR' ? AppColors.red : span.status == 'WARNING' ? AppColors.amber : AppColors.emerald;
                final left = (span.start / trace.duration * 100).clamp(0.0, 90.0);
                final width = (span.dur / trace.duration * 100).clamp(2.0, 100.0 - left);
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(width: 5, height: 5, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
                          const SizedBox(width: 5),
                          Expanded(child: Text(span.svc, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slate))),
                          Text('${span.dur}ms', style: TextStyle(fontSize: 10, color: color, fontFamily: 'monospace')),
                        ],
                      ),
                      const SizedBox(height: 3),
                      Text(span.op, style: const TextStyle(fontSize: 10, color: AppColors.slate500, fontFamily: 'monospace')),
                      const SizedBox(height: 4),
                      Stack(
                        children: [
                          Container(height: 6, decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(3))),
                          Positioned(
                            left: left,
                            width: width,
                            child: Container(height: 6, decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(3))),
                          ),
                        ],
                      ),
                      const SizedBox(height: 3),
                      Text(span.tag, style: const TextStyle(fontSize: 9, color: AppColors.slate400, fontFamily: 'monospace')),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }
}

class DqDetailPage extends StatelessWidget {
  final DqRuleInfo rule;
  const DqDetailPage({super.key, required this.rule});

  @override
  Widget build(BuildContext context) {
    final payload = const JsonEncoder.withIndent('  ').convert(rule.payload);
    return _DetailScaffold(
      title: rule.id,
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          MobileCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(child: Text(rule.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.slate))),
                    StatusBadge(status: rule.status),
                  ],
                ),
                const SizedBox(height: 6),
                Text('${rule.type} · ${rule.target}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SectionTitle(title: '检测结果'),
          const SizedBox(height: 8),
          MobileCard(
            child: Column(
              children: [
                InfoRow(label: '技术状态', value: rule.techTag, valueColor: AppColors.emerald),
                InfoRow(label: '业务结论', value: rule.bizConclusion, valueColor: rule.status == HealthStatus.critical ? AppColors.red : AppColors.amber),
                InfoRow(label: '检测字段', value: rule.field),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Text(rule.desc, style: const TextStyle(fontSize: 11, color: AppColors.slate500, height: 1.5)),
          const SizedBox(height: 14),
          SectionTitle(title: '原始 Payload'),
          const SizedBox(height: 8),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: const Color(0xFF1E293B), borderRadius: BorderRadius.circular(10)),
            child: Text(payload, style: const TextStyle(fontSize: 10, color: Color(0xFFA5F3FC), fontFamily: 'monospace', height: 1.5)),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }
}

class _DetailScaffold extends StatelessWidget {
  final String title;
  final Widget child;
  const _DetailScaffold({required this.title, required this.child});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios, size: 18),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
        centerTitle: true,
        backgroundColor: Colors.white,
        foregroundColor: AppColors.slate,
        elevation: 0,
      ),
      body: child,
    );
  }
}
