// SPDX-License-Identifier: MIT
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class DashboardTab extends StatelessWidget {
  final Function(AppInfo) onAppTap;
  final Function(AlertInfo) onAlertTap;

  const DashboardTab({super.key, required this.onAppTap, required this.onAlertTap});

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    final apps = model.filteredApps;

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        _KpiGrid(model: model),
        const SizedBox(height: 16),
        _AnomalyTicker(model: model, onAlertTap: onAlertTap),
        const SizedBox(height: 16),
        _TrendCard(model: model),
        const SizedBox(height: 16),
        SectionTitle(title: '核心服务运行状态', trailing: '点击卡片查看详情'),
        const SizedBox(height: 10),
        ...apps.map((app) => _AppHealthCard(app: app, onTap: () => onAppTap(app))),
      ],
    );
  }
}

class _KpiGrid extends StatelessWidget {
  final AppModel model;
  const _KpiGrid({required this.model});

  @override
  Widget build(BuildContext context) {
    return GridView.count(
      crossAxisCount: 2,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 10,
      crossAxisSpacing: 10,
      childAspectRatio: 1.85,
      children: [
        _KpiCard(
          icon: Icons.layers_rounded,
          iconColor: AppColors.blue,
          iconBg: AppColors.blueLight,
          label: '在线应用总数',
          value: '${model.apps.length}',
          valueSuffix: ' 全在线',
          valueColor: AppColors.slate,
          suffixColor: AppColors.emerald,
          hint: '覆盖 148 个监控对象',
          onTap: () {
            model.switchTab('infra');
            model.setInfraSubTab('apps');
          },
        ),
        _KpiCard(
          icon: Icons.error_outline_rounded,
          iconColor: AppColors.red,
          iconBg: const Color(0xFFFEF2F2),
          label: '异常应用数量',
          value: '${model.abnormalAppsCount}',
          valueSuffix: ' 需关注',
          valueColor: AppColors.red,
          suffixColor: AppColors.slate500,
          hint: '1 严重 · 2 警告',
          onTap: () {
            model.switchTab('infra');
            model.setInfraSubTab('apps');
          },
        ),
        _KpiCard(
          icon: Icons.notifications_active_rounded,
          iconColor: AppColors.amber,
          iconBg: const Color(0xFFFFFBE6),
          label: '待处理告警',
          value: '${model.pendingAlertCount}',
          valueSuffix: ' 条聚合',
          valueColor: AppColors.amber,
          suffixColor: AppColors.slate500,
          hint: '已抑制 39 条风暴告警',
          onTap: () => model.switchTab('alerts'),
        ),
        _KpiCard(
          icon: Icons.verified_user_rounded,
          iconColor: AppColors.emerald,
          iconBg: const Color(0xFFECFDF5),
          label: '整体可用率',
          value: '99.94%',
          valueColor: AppColors.emerald,
          hint: '今日请求 698.7 万次',
          onTap: () {
            model.switchTab('infra');
            model.setInfraSubTab('api');
          },
        ),
      ],
    );
  }
}

class _KpiCard extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final Color iconBg;
  final String label;
  final String value;
  final String? valueSuffix;
  final Color valueColor;
  final Color? suffixColor;
  final String hint;
  final VoidCallback onTap;

  const _KpiCard({
    required this.icon,
    required this.iconColor,
    required this.iconBg,
    required this.label,
    required this.value,
    required this.valueColor,
    required this.hint,
    required this.onTap,
    this.valueSuffix,
    this.suffixColor,
  });

  @override
  Widget build(BuildContext context) {
    return MobileCard(
      padding: const EdgeInsets.all(12),
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(label, style: const TextStyle(fontSize: 11, color: AppColors.slate500)),
              const Spacer(),
              Container(
                width: 20,
                height: 20,
                decoration: BoxDecoration(color: iconBg, borderRadius: BorderRadius.circular(5)),
                child: Icon(icon, size: 12, color: iconColor),
              ),
            ],
          ),
          const SizedBox(height: 4),
          RichText(
            text: TextSpan(
              children: [
                TextSpan(text: value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: valueColor, fontFamily: 'monospace')),
                if (valueSuffix != null)
                  TextSpan(text: valueSuffix, style: TextStyle(fontSize: 11, color: suffixColor ?? AppColors.slate500)),
              ],
            ),
          ),
          const SizedBox(height: 2),
          Text(hint, style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
        ],
      ),
    );
  }
}

class _AnomalyTicker extends StatelessWidget {
  final AppModel model;
  final Function(AlertInfo) onAlertTap;
  const _AnomalyTicker({required this.model, required this.onAlertTap});

  @override
  Widget build(BuildContext context) {
    final alerts = model.alerts.take(3).toList();
    return Column(
      children: [
        SectionTitle(
          title: '实时异常动态',
          icon: Icons.bolt_rounded,
          trailing: '全部告警 →',
          onTrailingTap: () => model.switchTab('alerts'),
        ),
        const SizedBox(height: 8),
        SizedBox(
          height: 96,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: alerts.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (context, index) {
              final al = alerts[index];
              final color = statusColor(al.severity);
              return SizedBox(
                width: 275,
                child: MobileCard(
                  padding: const EdgeInsets.all(12),
                  onTap: () => onAlertTap(al),
                  leftBorder: color,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          StatusBadge(status: al.severity),
                          const Spacer(),
                          Text('${al.time} · 聚合${al.count}次', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(al.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate)),
                      const Spacer(),
                      Row(
                        children: [
                          Expanded(child: Text(al.app, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: AppColors.slate500))),
                          const Text('立即处置 →', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.blue)),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

class _TrendCard extends StatelessWidget {
  final AppModel model;
  const _TrendCard({required this.model});

  @override
  Widget build(BuildContext context) {
    return MobileCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('核心链路 QPS 与平均耗时', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.slate)),
                    SizedBox(height: 2),
                    Text('峰值 QPS 18.6k · 当前平均耗时 148ms', style: TextStyle(fontSize: 10, color: AppColors.slate400)),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.all(2),
                decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(6)),
                child: Row(
                  children: ['15m', '1h', '6h', '24h'].map((t) {
                    final active = model.timeRange == t;
                    return GestureDetector(
                      onTap: () => model.setTimeRange(t),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                        decoration: BoxDecoration(
                          color: active ? Colors.white : Colors.transparent,
                          borderRadius: BorderRadius.circular(4),
                          boxShadow: active
                              ? [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 2)]
                              : null,
                        ),
                        child: Text(t, style: TextStyle(fontSize: 10, fontWeight: active ? FontWeight.bold : FontWeight.normal, color: active ? AppColors.blue : AppColors.slate500)),
                      ),
                    );
                  }).toList(),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          const _TrendChart(),
        ],
      ),
    );
  }
}

class _TrendChart extends StatelessWidget {
  const _TrendChart();

  @override
  Widget build(BuildContext context) {
    final points = [42.0, 48, 45, 62, 58, 71, 66, 82, 76, 91, 85, 96, 88, 74, 69, 61];
    return SizedBox(
      height: 130,
      child: CustomPaint(painter: _LineChartPainter(points)),
    );
  }
}

class _LineChartPainter extends CustomPainter {
  final List<double> points;
  _LineChartPainter(this.points);

  @override
  void paint(Canvas canvas, Size size) {
    final gridPaint = Paint()
      ..color = const Color(0xFFE2E8F0)
      ..strokeWidth = 0.6;
    for (int i = 0; i <= 3; i++) {
      final y = size.height / 3 * i;
      canvas.drawLine(Offset(28, y), Offset(size.width, y), gridPaint);
    }

    final max = 100.0;
    final stepX = (size.width - 30) / (points.length - 1);
    final toOffset = (double v, int i) => Offset(28 + i * stepX, size.height - (v / max) * size.height);

    final fillPaint = Paint()
      ..shader = LinearGradient(
        colors: [AppColors.blue.withOpacity(0.22), AppColors.blue.withOpacity(0.01)],
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    final fillPath = Path()
      ..moveTo(28, size.height)
      ..lineTo(toOffset(points[0], 0).dx, toOffset(points[0], 0).dy);
    for (int i = 1; i < points.length; i++) {
      fillPath.lineTo(toOffset(points[i], i).dx, toOffset(points[i], i).dy);
    }
    fillPath.lineTo(size.width, size.height);
    fillPath.close();
    canvas.drawPath(fillPath, fillPaint);

    final linePaint = Paint()
      ..color = AppColors.blue
      ..strokeWidth = 2
      ..style = PaintingStyle.stroke;
    final linePath = Path();
    for (int i = 0; i < points.length; i++) {
      final p = toOffset(points[i], i);
      if (i == 0) linePath.moveTo(p.dx, p.dy);
      else linePath.lineTo(p.dx, p.dy);
    }
    canvas.drawPath(linePath, linePaint);

    final labelPaint = Paint()..color = AppColors.slate400;
    canvas.drawLine(Offset(28, 0), Offset(28, size.height), labelPaint..strokeWidth = 0.6);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _AppHealthCard extends StatelessWidget {
  final AppInfo app;
  final VoidCallback onTap;

  const _AppHealthCard({required this.app, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final cpuColor = app.cpu > 85 ? AppColors.red : app.cpu > 70 ? AppColors.amber : AppColors.blue;
    final memColor = app.mem > 85 ? AppColors.red : app.mem > 75 ? AppColors.amber : AppColors.emerald;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: MobileCard(
        onTap: onTap,
        child: Column(
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Flexible(child: Text(app.name, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.slate))),
                          const SizedBox(width: 5),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                            decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(4)),
                            child: Text(app.env, style: const TextStyle(fontSize: 10, color: AppColors.slate500, fontFamily: 'monospace')),
                          ),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Text(app.code, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: AppColors.slate400, fontFamily: 'monospace')),
                    ],
                  ),
                ),
                StatusBadge(status: app.status),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(child: MetricBar(label: 'CPU', value: app.cpu, color: cpuColor)),
                const SizedBox(width: 14),
                Expanded(child: MetricBar(label: '内存', value: app.mem, color: memColor)),
              ],
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.on(top: 8),
              decoration: const BoxDecoration(border: Border(top: BorderSide(color: Color(0xFFF1F5F9)))),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  RichText(
                    text: TextSpan(
                      children: [
                        const TextSpan(text: '成功率 ', style: TextStyle(fontSize: 11, color: AppColors.slate500)),
                        TextSpan(text: '${app.successRate}%', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: app.successRate < 98 ? AppColors.red : AppColors.emerald)),
                      ],
                    ),
                  ),
                  RichText(
                    text: TextSpan(
                      children: [
                        const TextSpan(text: 'P99 ', style: TextStyle(fontSize: 11, color: AppColors.slate500)),
                        TextSpan(text: '${app.p99}ms', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slate)),
                      ],
                    ),
                  ),
                  const Row(
                    children: [
                      Text('详情', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.blue)),
                      Icon(Icons.chevron_right, size: 14, color: AppColors.blue),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
