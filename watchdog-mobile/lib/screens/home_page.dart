// SPDX-License-Identifier: MIT
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/screens/alerts_tab.dart';
import 'package:watchdog_mobile/screens/config_tab.dart';
import 'package:watchdog_mobile/screens/dashboard_tab.dart';
import 'package:watchdog_mobile/screens/detail_pages.dart';
import 'package:watchdog_mobile/screens/infra_tab.dart';
import 'package:watchdog_mobile/screens/sheets.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  int _countdown = 30;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      setState(() => _countdown = _countdown <= 1 ? 30 : _countdown - 1);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    final body = _buildBody(model);

    return Scaffold(
      backgroundColor: AppColors.surface,
      body: SafeArea(
        child: Column(
          children: [
            _TopBar(countdown: _countdown),
            Expanded(child: body),
            _BottomNav(model: model),
          ],
        ),
      ),
    );
  }

  Widget _buildBody(AppModel model) {
    switch (model.activeTab) {
      case 'infra':
        return InfraTab(
          onProbeTap: (_) _showToast('拨测任务已触发，正在采样...'),
          onTraceTap: (trace) => _pushDetail(TraceDetailPage(trace: trace)),
          onDqTap: (dq) => _pushDetail(DqDetailPage(rule: dq)),
        );
      case 'alerts':
        return AlertsTab(onAlertTap: (alert) => _showAlertSheet(alert));
      case 'config':
        return ConfigTab(onAddApp: () => _showSheet(const AddAppSheet()));
      default:
        return DashboardTab(
          onAppTap: (app) => _pushDetail(AppDetailPage(app: app)),
          onAlertTap: (alert) => _showAlertSheet(alert),
        );
    }
  }

  void _pushDetail(Widget page) {
    Navigator.of(context).push(MaterialPageRoute(builder: (_) => page));
  }

  void _showAlertSheet(AlertInfo alert) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => ChangeNotifierProvider.value(value: context.read<AppModel>(), child: AlertActionSheet(alert: alert)),
    );
  }

  void _showSheet(Widget sheet) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => ChangeNotifierProvider.value(value: context.read<AppModel>(), child: sheet),
    );
  }

  void _showToast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg), duration: const Duration(seconds: 2)));
  }
}

class _TopBar extends StatelessWidget {
  final int countdown;
  const _TopBar({required this.countdown});

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Color(0xFFE2E8F0)))),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(color: AppColors.blue, borderRadius: BorderRadius.circular(8)),
                child: const Icon(Icons.monitor_heart_rounded, size: 16, color: Colors.white),
              ),
              const SizedBox(width: 8),
              const Text('OpsWatch', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.slate)),
              const SizedBox(width: 6),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(color: const Color(0xFFECFDF5), borderRadius: BorderRadius.circular(10), border: Border.all(color: const Color(0xFFA7F3D0))),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(width: 5, height: 5, decoration: const BoxDecoration(color: AppColors.emerald, shape: BoxShape.circle)),
                    const SizedBox(width: 3),
                    const Text('实时', style: TextStyle(fontSize: 10, color: Color(0xFF047857))),
                  ],
                ),
              ),
              const Spacer(),
              GestureDetector(
                onTap: () => _showSheet(context, const SearchSheet()),
                child: Container(
                  padding: const EdgeInsets.all(7),
                  decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(10)),
                  child: const Icon(Icons.search, size: 17, color: AppColors.slate500),
                ),
              ),
              const SizedBox(width: 6),
              GestureDetector(
                onTap: () => _showToast('数据已刷新'),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                  decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(10)),
                  child: Row(
                    children: [
                      const Icon(Icons.refresh_rounded, size: 14, color: AppColors.blue),
                      const SizedBox(width: 3),
                      Text('${countdown}s', style: const TextStyle(fontSize: 11, fontFamily: 'monospace', color: AppColors.slate)),
                    ],
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              GestureDetector(
                onTap: () => _showSheet(context, const AppFilterSheet()),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 7),
                  decoration: BoxDecoration(color: const Color(0xFFF8FAFC), borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.border)),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.layers_rounded, size: 14, color: AppColors.blue),
                      const SizedBox(width: 5),
                      ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 170),
                        child: Text(
                          model.selectedAppId == 'ALL'
                              ? '全部应用 (${model.apps.length})'
                              : (model.apps.where((a) => a.id == model.selectedAppId).isNotEmpty
                                  ? model.apps.firstWhere((a) => a.id == model.selectedAppId).name
                                  : '全部应用 (${model.apps.length})'),
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: AppColors.slate),
                        ),
                      ),
                      const Icon(Icons.keyboard_arrow_down, size: 14, color: AppColors.slate400),
                    ],
                  ),
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.all(2),
                decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(8), border: Border.all(color: const Color(0xFFE2E8F0))),
                child: Row(
                  children: ['PROD', 'STAGING', 'DEV'].map((env) {
                    final label = env == 'PROD' ? '生产' : env == 'STAGING' ? '测试' : '开发';
                    final active = model.selectedEnv == env;
                    return GestureDetector(
                      onTap: () => model.setEnv(env),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
                        decoration: BoxDecoration(color: active ? Colors.white : Colors.transparent, borderRadius: BorderRadius.circular(6)),
                        child: Text(label, style: TextStyle(fontSize: 10, fontWeight: active ? FontWeight.bold : FontWeight.w500, color: active ? AppColors.blue : AppColors.slate500)),
                      ),
                    );
                  }).toList(),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  void _showSheet(BuildContext context, Widget sheet) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => ChangeNotifierProvider.value(value: context.read<AppModel>(), child: sheet),
    );
  }

  void _showToast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg), duration: const Duration(seconds: 2)));
  }
}

class _BottomNav extends StatelessWidget {
  final AppModel model;
  const _BottomNav({required this.model});

  @override
  Widget build(BuildContext context) {
    final tabs = [
      ('dashboard', Icons.dashboard_rounded, '监控大盘'),
      ('infra', Icons.dns_rounded, '设施与质量'),
      ('alerts', Icons.notifications_active_rounded, '告警中心'),
      ('config', Icons.tune_rounded, '配置与我的'),
    ];
    return Container(
      color: Colors.white,
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.border))),
      padding: const EdgeInsets.only(top: 4, bottom: 6),
      child: Row(
        children: tabs.map((t) {
          final active = model.activeTab == t.$1;
          final color = active ? AppColors.blue : AppColors.slate500;
          return Expanded(
            child: GestureDetector(
              onTap: () => model.switchTab(t.$1),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Stack(
                    children: [
                      Icon(t.$2, size: 21, color: color),
                      if (t.$1 == 'alerts' && model.pendingAlertCount > 0)
                        Positioned(
                          right: -8,
                          top: -3,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                            constraints: const BoxConstraints(minWidth: 15, minHeight: 15),
                            decoration: const BoxDecoration(color: AppColors.red, shape: BoxShape.circle),
                            child: Center(child: Text('${model.pendingAlertCount}', style: const TextStyle(fontSize: 9, color: Colors.white, fontWeight: FontWeight.bold))),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 2),
                  Text(t.$3, style: TextStyle(fontSize: 10, fontWeight: active ? FontWeight.bold : FontWeight.w500, color: color)),
                ],
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
