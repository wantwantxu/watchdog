// SPDX-License-Identifier: MIT
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class AlertsTab extends StatelessWidget {
  final Function(AlertInfo) onAlertTap;
  const AlertsTab({super.key, required this.onAlertTap});

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();

    List<AlertInfo> filtered = model.alerts;
    if (model.alertStatusFilter != 'ALL') {
      filtered = filtered.where((a) => a.status == model.alertStatusFilter).toList();
    }
    if (model.alertSevFilter != 'ALL') {
      filtered = filtered.where((a) => a.statusLabel == model.alertSevFilter).toList();
    }

    return Column(
      children: [
        _FilterBar(model: model),
        Expanded(
          child: filtered.isEmpty
              ? const Center(child: Text('当前筛选条件下无告警', style: TextStyle(color: AppColors.slate400)))
              : ListView.builder(
                  padding: const EdgeInsets.all(14),
                  itemCount: filtered.length,
                  itemBuilder: (context, index) {
                    final al = filtered[index];
                    return _AlertCard(alert: al, onTap: () => onAlertTap(al));
                  },
                ),
        ),
      ],
    );
  }
}

extension on AlertInfo {
  String get statusLabel {
    switch (severity) {
      case HealthStatus.critical:
        return 'CRITICAL';
      case HealthStatus.warning:
        return 'WARNING';
      default:
        return 'NORMAL';
    }
  }
}

class _FilterBar extends StatelessWidget {
  final AppModel model;
  const _FilterBar({required this.model});

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
      child: Column(
        children: [
          Row(
            children: ['ALL', '待处理', '处理中', '已恢复'].map((s) {
              final active = model.alertStatusFilter == s;
              return Expanded(
                child: GestureDetector(
                  onTap: () => model.setAlertStatusFilter(s),
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 6),
                    decoration: BoxDecoration(
                      color: active ? AppColors.blueLight : Colors.transparent,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      s == 'ALL' ? '全部' : s,
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 11, fontWeight: active ? FontWeight.bold : FontWeight.w500, color: active ? AppColors.blue : AppColors.slate500),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 6),
          Row(
            children: ['ALL', 'CRITICAL', 'WARNING'].map((s) {
              final active = model.alertSevFilter == s;
              final color = s == 'CRITICAL' ? AppColors.red : s == 'WARNING' ? AppColors.amber : AppColors.slate500;
              return Expanded(
                child: GestureDetector(
                  onTap: () => model.setAlertSevFilter(s),
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 5),
                    decoration: BoxDecoration(
                      color: active ? color.withOpacity(0.1) : Colors.transparent,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: active ? color.withOpacity(0.3) : Colors.transparent),
                    ),
                    child: Text(
                      s == 'ALL' ? '全部级别' : s,
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 10, fontWeight: active ? FontWeight.bold : FontWeight.w500, color: active ? color : AppColors.slate500),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}

class _AlertCard extends StatelessWidget {
  final AlertInfo alert;
  final VoidCallback onTap;
  const _AlertCard({required this.alert, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final sevColor = statusColor(alert.severity);
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: MobileCard(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                StatusBadge(status: alert.severity),
                const SizedBox(width: 6),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: alert.status == '已恢复'
                        ? const Color(0xFFECFDF5)
                        : alert.status == '处理中'
                            ? const Color(0xFFEFF6FF)
                            : const Color(0xFFFFFBE6),
                    borderRadius: BorderRadius.circular(5),
                  ),
                  child: Text(alert.status, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: alert.status == '已恢复' ? AppColors.emerald : alert.status == '处理中' ? AppColors.blue : AppColors.amber)),
                ),
                const Spacer(),
                Text(alert.time, style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
              ],
            ),
            const SizedBox(height: 7),
            Text(alert.title, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate, height: 1.35)),
            const SizedBox(height: 6),
            Text(alert.target, style: const TextStyle(fontSize: 10, color: AppColors.slate400, fontFamily: 'monospace')),
            const SizedBox(height: 9),
            Container(
              padding: const EdgeInsets.on(top: 8),
              decoration: const BoxDecoration(border: Border(top: BorderSide(color: Color(0xFFF1F5F9)))),
              child: Row(
                children: [
                  Icon(Icons.apps_outlined, size: 12, color: AppColors.slate400),
                  const SizedBox(width: 3),
                  Expanded(child: Text(alert.app, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 10, color: AppColors.slate500))),
                  const SizedBox(width: 8),
                  Text('聚合${alert.count}次 · ${alert.duration}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                  const SizedBox(width: 6),
                  Icon(Icons.chevron_right, size: 14, color: sevColor),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
