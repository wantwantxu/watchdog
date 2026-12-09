// SPDX-License-Identifier: MIT
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class InfraTab extends StatelessWidget {
  final Function(ProbeInfo) onProbeTap;
  final Function(TraceInfo) onTraceTap;
  final Function(DqRuleInfo) onDqTap;

  const InfraTab({
    super.key,
    required this.onProbeTap,
    required this.onTraceTap,
    required this.onDqTap,
  });

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    return Column(
      children: [
        _SubTabBar(model: model),
        Expanded(child: _buildContent(model)),
      ],
    );
  }

  Widget _buildContent(AppModel model) {
    switch (model.infraSubTab) {
      case 'db':
        return _DatabaseList(model: model);
      case 'api':
        return _ApiList(model: model, onProbeTap: onProbeTap);
      case 'dq':
        return _DqList(model: model, onDqTap: onDqTap);
      default:
        return _ServerList(model: model, onTraceTap: onTraceTap);
    }
  }
}

class _SubTabBar extends StatelessWidget {
  final AppModel model;
  const _SubTabBar({required this.model});

  @override
  Widget build(BuildContext context) {
    final tabs = [
      ('apps', '服务器'),
      ('db', '数据库'),
      ('api', '接口拨测'),
      ('dq', '数据质量'),
    ];
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
      child: Row(
        children: tabs.map((t) {
          final active = model.infraSubTab == t.$1;
          return Expanded(
            child: GestureDetector(
              onTap: () => model.setInfraSubTab(t.$1),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 7),
                decoration: BoxDecoration(
                  color: active ? AppColors.blueLight : Colors.transparent,
                  borderRadius: BorderRadius.circular(7),
                ),
                child: Text(
                  t.$2,
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 11, fontWeight: active ? FontWeight.bold : FontWeight.w500, color: active ? AppColors.blue : AppColors.slate500),
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}

class _ServerList extends StatelessWidget {
  final AppModel model;
  final Function(TraceInfo) onTraceTap;
  const _ServerList({required this.model, required this.onTraceTap});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        SectionTitle(title: '服务器节点负载 (${model.servers.length})'),
        const SizedBox(height: 10),
        ...model.servers.map((s) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MobileCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.computer_rounded, size: 16, color: AppColors.blue),
                        const SizedBox(width: 6),
                        Expanded(child: Text(s.hostname, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate))),
                        StatusBadge(status: s.status),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text('${s.ip} · ${s.os}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(child: MetricBar(label: 'CPU', value: s.cpu, color: s.cpu > 85 ? AppColors.red : s.cpu > 70 ? AppColors.amber : AppColors.blue)),
                        const SizedBox(width: 12),
                        Expanded(child: MetricBar(label: '内存', value: s.mem, color: s.mem > 85 ? AppColors.red : s.mem > 75 ? AppColors.amber : AppColors.emerald)),
                        const SizedBox(width: 12),
                        Expanded(child: MetricBar(label: '磁盘', value: s.disk, color: s.disk > 80 ? AppColors.amber : AppColors.emerald)),
                      ],
                    ),
                  ],
                ),
              ),
            )),
        const SizedBox(height: 6),
        SectionTitle(title: '链路追踪采样', trailing: '查看全部'),
        const SizedBox(height: 10),
        ...model.traces.map((tr) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MobileCard(
                onTap: () => onTraceTap(tr),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        StatusBadge(status: tr.status),
                        const Spacer(),
                        Text('${tr.duration}ms', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate, fontFamily: 'monospace')),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(tr.api, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slate)),
                    const SizedBox(height: 4),
                    Text('${tr.traceId} · ${tr.spans.length} spans · ${tr.time}', style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
                  ],
                ),
              ),
            )),
      ],
    );
  }
}

class _DatabaseList extends StatelessWidget {
  final AppModel model;
  const _DatabaseList({required this.model});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        SectionTitle(title: '数据库实例 (${model.databases.length})'),
        const SizedBox(height: 10),
        ...model.databases.map((db) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MobileCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.storage_rounded, size: 16, color: AppColors.blue),
                        const SizedBox(width: 6),
                        Expanded(child: Text(db.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate))),
                        StatusBadge(status: db.status),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text('${db.engine} · ${db.app}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                    const Divider(height: 16),
                    InfoRow(label: '实例连接', value: db.instConn),
                    InfoRow(label: '慢 SQL', value: db.slowSql, valueColor: db.slowSql.startsWith('14') ? AppColors.red : null),
                    InfoRow(label: '平均 SQL 耗时', value: db.avgSql),
                    InfoRow(label: '复制延迟 / 锁等待', value: '${db.replLag} · ${db.lockWaits}'),
                    InfoRow(label: '空间使用率', value: db.space),
                    const Divider(height: 12),
                    InfoRow(label: '连接池 (${db.poolType})', value: db.poolActive),
                    InfoRow(label: '连接等待', value: db.poolWait, valueColor: db.poolWait.contains('偏高') ? AppColors.red : null),
                  ],
                ),
              ),
            )),
        const SizedBox(height: 6),
        SectionTitle(title: '中间件集群 (${model.middlewares.length})'),
        const SizedBox(height: 10),
        ...model.middlewares.map((mw) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MobileCard(
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                      decoration: BoxDecoration(color: AppColors.blueLight, borderRadius: BorderRadius.circular(5)),
                      child: Text(mw.type, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.blue)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(mw.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate)),
                          const SizedBox(height: 3),
                          Text('${mw.k1} · ${mw.k2} · ${mw.k3}', style: const TextStyle(fontSize: 10, color: AppColors.slate500)),
                        ],
                      ),
                    ),
                    StatusBadge(status: mw.status),
                  ],
                ),
              ),
            )),
      ],
    );
  }
}

class _ApiList extends StatelessWidget {
  final AppModel model;
  final Function(ProbeInfo) onProbeTap;
  const _ApiList({required this.model, required this.onProbeTap});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        SectionTitle(title: '接口拨测任务 (${model.probes.length})'),
        const SizedBox(height: 10),
        ...model.probes.map((p) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MobileCard(
                onTap: () => onProbeTap(p),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                          decoration: BoxDecoration(
                            color: p.method == 'POST' ? const Color(0xFFEFF6FF) : const Color(0xFFECFDF5),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(p.method, style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: p.method == 'POST' ? AppColors.blue : AppColors.emerald)),
                        ),
                        const SizedBox(width: 6),
                        Expanded(child: Text(p.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate))),
                        StatusBadge(status: p.status),
                      ],
                    ),
                    const SizedBox(height: 5),
                    Text(p.url, style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        _MiniStat(label: '成功率', value: p.rate, color: p.rate.startsWith('94') ? AppColors.red : AppColors.emerald),
                        const SizedBox(width: 16),
                        _MiniStat(label: 'P99', value: p.p99, color: AppColors.slate),
                      ],
                    ),
                  ],
                ),
              ),
            )),
      ],
    );
  }
}

class _MiniStat extends StatelessWidget {
  final String label;
  final String value;
  final Color color;
  const _MiniStat({required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
        Text(value, style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: color, fontFamily: 'monospace')),
      ],
    );
  }
}

class _DqList extends StatelessWidget {
  final AppModel model;
  final Function(DqRuleInfo) onDqTap;
  const _DqList({required this.model, required this.onDqTap});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        SectionTitle(title: '数据质量规则 (${model.dqRules.length})'),
        const SizedBox(height: 10),
        ...model.dqRules.map((dq) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MobileCard(
                onTap: () => onDqTap(dq),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                          decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(4)),
                          child: Text(dq.id, style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: AppColors.slate500, fontFamily: 'monospace')),
                        ),
                        const SizedBox(width: 6),
                        Expanded(child: Text(dq.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate))),
                        StatusBadge(status: dq.status),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text('${dq.type} · ${dq.target}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(color: const Color(0xFFF8FAFC), borderRadius: BorderRadius.circular(6)),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('技术状态: ${dq.techTag}', style: const TextStyle(fontSize: 10, color: AppColors.slate500)),
                          const SizedBox(height: 3),
                          Text('业务结论: ${dq.bizConclusion}', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: dq.status == HealthStatus.critical ? AppColors.red : AppColors.amber)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            )),
      ],
    );
  }
}
