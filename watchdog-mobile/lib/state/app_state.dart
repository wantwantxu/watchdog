// SPDX-License-Identifier: MIT
import 'package:flutter/foundation.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/state/mock_data.dart';

class AppModel extends ChangeNotifier {
  String activeTab = 'dashboard';
  String infraSubTab = 'apps';
  String selectedAppId = 'ALL';
  String selectedEnv = 'PROD';
  String timeRange = '1h';
  String alertStatusFilter = 'ALL';
  String alertSevFilter = 'ALL';
  bool quietMode = false;

  final List<AppInfo> apps = MockData.apps();
  final List<ServerInfo> servers = MockData.servers();
  final List<DatabaseInfo> databases = MockData.databases();
  final List<MiddlewareInfo> middlewares = MockData.middlewares();
  final List<ProbeInfo> probes = MockData.probes();
  final List<TraceInfo> traces = MockData.traces();
  final List<DqRuleInfo> dqRules = MockData.dqRules();
  final List<AlertInfo> alerts = MockData.alerts();
  final List<IntegrationInfo> integrations = MockData.integrations();
  final List<ChannelInfo> channels = MockData.channels();
  final List<AuditLogInfo> auditLogs = MockData.auditLogs();

  void switchTab(String tab) {
    activeTab = tab;
    notifyListeners();
  }

  void setInfraSubTab(String tab) {
    infraSubTab = tab;
    notifyListeners();
  }

  void setEnv(String env) {
    selectedEnv = env;
    notifyListeners();
  }

  void setApp(String appId) {
    selectedAppId = appId;
    notifyListeners();
  }

  void setTimeRange(String range) {
    timeRange = range;
    notifyListeners();
  }

  void setAlertStatusFilter(String value) {
    alertStatusFilter = value;
    notifyListeners();
  }

  void setAlertSevFilter(String value) {
    alertSevFilter = value;
    notifyListeners();
  }

  void toggleQuietMode() {
    quietMode = !quietMode;
    notifyListeners();
  }

  List<AppInfo> get filteredApps {
    if (selectedAppId == 'ALL') return apps;
    return apps.where((a) => a.id == selectedAppId).toList();
  }

  List<AlertInfo> get activeAlerts => alerts
      .where((a) => a.status == '待处理' || a.status == '处理中')
      .toList();

  int get abnormalAppsCount => apps.where((a) => a.status != HealthStatus.normal).length;

  int get pendingAlertCount => activeAlerts.length;

  void acknowledgeAlert(String id) {
    final alert = alerts.where((a) => a.id == id).firstOrNull;
    if (alert == null) return;
    alert.status = '处理中';
    if (alert.assignee == '未分派') alert.assignee = '陈默';
    alert.timeline.add('刚刚 陈默认领告警并进入处理流程');
    notifyListeners();
  }

  void closeAlert(String id) {
    final alert = alerts.where((a) => a.id == id).firstOrNull;
    if (alert == null) return;
    alert.status = '已恢复';
    alert.timeline.add('刚刚 告警关闭，状态变更为已恢复');
    notifyListeners();
  }

  void assignAlert(String id, String assignee) {
    final alert = alerts.where((a) => a.id == id).firstOrNull;
    if (alert == null) return;
    alert.assignee = assignee;
    alert.timeline.add('刚刚 告警分派给 $assignee');
    notifyListeners();
  }

  void addAlertNote(String id, String note) {
    final alert = alerts.where((a) => a.id == id).firstOrNull;
    if (alert == null || note.trim().isEmpty) return;
    alert.notes.add('陈默: $note');
    alert.timeline.add('刚刚 陈默添加处置备注: $note');
    notifyListeners();
  }

  void addApp({
    required String name,
    required String code,
    required String group,
    required String owner,
  }) {
    apps.add(AppInfo(
      id: 'APP-${DateTime.now().millisecond}',
      name: name,
      code: code,
      group: group,
      env: 'PROD',
      status: HealthStatus.normal,
      cpu: 21.0,
      mem: 44.5,
      p99: 45,
      avgRt: 19,
      successRate: 100.0,
      heartbeat: '刚刚',
      alerts: 0,
      owner: owner,
      stack: 'Spring Boot 3.2',
      ip: '10.24.30.12:8080',
      enabled: true,
      jvm: const JvmInfo(heap: '1.1 / 4.0 GB', oldGen: '29%', metaspace: '41%', gc: '2次 / 0.04s', threads: '12 / 80'),
      threadPool: const ThreadPoolInfo(name: 'http-nio-8080-exec', active: 8, max: 128, queue: 0),
      apis: const [],
      deps: const ['营销优惠券服务 -> Redis Cluster'],
    ));
    notifyListeners();
  }
}
