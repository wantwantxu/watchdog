// SPDX-License-Identifier: MIT
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class ConfigTab extends StatelessWidget {
  final VoidCallback onAddApp;
  const ConfigTab({super.key, required this.onAddApp});

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        MobileCard(
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: const BoxDecoration(color: AppColors.blue, shape: BoxShape.circle),
                child: const Center(child: Text('陈', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold))),
              ),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('陈默', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.slate)),
                    SizedBox(height: 2),
                    Text('SRE 架构师 · 平台管理员', style: TextStyle(fontSize: 11, color: AppColors.slate500)),
                  ],
                ),
              ),
              StatusBadge(status: HealthStatus.normal, label: '在线'),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SectionTitle(title: '纳管应用启停管理 (${model.apps.length})', trailing: '新增应用', onTrailingTap: onAddApp),
        const SizedBox(height: 10),
        ...model.apps.map((app) => Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: MobileCard(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(app.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate)),
                          const SizedBox(height: 2),
                          Text(app.code, style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
                        ],
                      ),
                    ),
                    StatusBadge(status: app.status),
                  ],
                ),
              ),
            )),
        const SizedBox(height: 10),
        SectionTitle(title: '监控适配器 (${model.integrations.length})'),
        const SizedBox(height: 10),
        ...model.integrations.map((intg) => Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: MobileCard(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                      decoration: BoxDecoration(color: AppColors.blueLight, borderRadius: BorderRadius.circular(5)),
                      child: Text(intg.type, style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: AppColors.blue)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(intg.name, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.slate)),
                          const SizedBox(height: 2),
                          Text('${intg.role} · ${intg.latency}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                        ],
                      ),
                    ),
                    StatusBadge(status: intg.status, label: intg.isViz ? '外链' : null),
                  ],
                ),
              ),
            )),
        const SizedBox(height: 10),
        SectionTitle(title: '通知渠道 (${model.channels.length})'),
        const SizedBox(height: 10),
        MobileCard(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          child: Column(
            children: model.channels.map((ch) => Row(
              children: [
                Expanded(child: Text(ch.name, style: const TextStyle(fontSize: 12, color: AppColors.slate))),
                Switch(
                  value: ch.enabled,
                  activeColor: AppColors.blue,
                  onChanged: (v) => model.notifyListeners(),
                ),
              ],
            )).toList(),
          ),
        ),
        const SizedBox(height: 16),
        SectionTitle(title: '个人操作审计日志'),
        const SizedBox(height: 10),
        MobileCard(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: model.auditLogs.map((log) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 7),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(log.time, style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
                  const SizedBox(width: 8),
                  Expanded(
                    child: RichText(
                      text: TextSpan(
                        children: [
                          TextSpan(text: '${log.user} ', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.blue)),
                          TextSpan(text: log.text, style: const TextStyle(fontSize: 11, color: AppColors.slate500)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            )).toList(),
          ),
        ),
        const SizedBox(height: 20),
      ],
    );
  }
}
