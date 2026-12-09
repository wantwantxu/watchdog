// SPDX-License-Identifier: MIT
import 'package:flutter/material.dart';
import 'package:watchdog_mobile/models/models.dart';

class AppColors {
  static const blue = Color(0xFF165DFF);
  static const blueLight = Color(0xFFEFF6FF);
  static const surface = Color(0xFFF5F7FA);
  static const border = Color(0xFFE5E8EF);
  static const emerald = Color(0xFF10B981);
  static const amber = Color(0xFFF59E0B);
  static const red = Color(0xFFEF4444);
  static const slate = Color(0xFF1E293B);
  static const slate500 = Color(0xFF64748B);
  static const slate400 = Color(0xFF94A3B8);
}

Color statusColor(HealthStatus status) {
  switch (status) {
    case HealthStatus.normal:
      return AppColors.emerald;
    case HealthStatus.warning:
      return AppColors.amber;
    case HealthStatus.critical:
      return AppColors.red;
    case HealthStatus.unknown:
      return AppColors.slate400;
  }
}

String statusLabel(HealthStatus status) {
  switch (status) {
    case HealthStatus.normal:
      return '正常';
    case HealthStatus.warning:
      return '警告';
    case HealthStatus.critical:
      return '严重';
    case HealthStatus.unknown:
      return '未知';
  }
}

class StatusBadge extends StatelessWidget {
  final HealthStatus status;
  final String? label;
  final bool pulse;

  const StatusBadge({
    super.key,
    required this.status,
    this.label,
    this.pulse = false,
  });

  @override
  Widget build(BuildContext context) {
    final color = statusColor(status);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
      decoration: BoxDecoration(
        color: color.withOpacity(0.08),
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 6,
            height: 6,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          ),
          const SizedBox(width: 4),
          Text(
            label ?? statusLabel(status),
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w600,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}

class SectionTitle extends StatelessWidget {
  final String title;
  final String? trailing;
  final IconData? icon;
  final VoidCallback? onTrailingTap;

  const SectionTitle({
    super.key,
    required this.title,
    this.trailing,
    this.icon,
    this.onTrailingTap,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 2),
      child: Row(
        children: [
          if (icon != null) ...[
            Icon(icon, size: 15, color: AppColors.amber),
            const SizedBox(width: 5),
          ],
          Text(title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.slate)),
          const Spacer(),
          if (trailing != null)
            GestureDetector(
              onTap: onTrailingTap,
              child: Text(trailing!, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: AppColors.blue)),
            ),
        ],
      ),
    );
  }
}

class MetricBar extends StatelessWidget {
  final String label;
  final double value;
  final Color color;
  final String Function(double)? formatter;

  const MetricBar({
    super.key,
    required this.label,
    required this.value,
    required this.color,
    this.formatter,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: AppColors.slate500)),
            Text(
              formatter?.call(value) ?? '${value.toStringAsFixed(1)}%',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: color),
            ),
          ],
        ),
        const SizedBox(height: 4),
        ClipRRect(
          borderRadius: BorderRadius.circular(4),
          child: LinearProgressIndicator(
            value: (value / 100).clamp(0.0, 1.0),
            minHeight: 6,
            backgroundColor: const Color(0xFFF1F5F9),
            color: color,
          ),
        ),
      ],
    );
  }
}

class InfoRow extends StatelessWidget {
  final String label;
  final String value;
  final Color? valueColor;

  const InfoRow({super.key, required this.label, required this.value, this.valueColor});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: AppColors.slate500)),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: valueColor ?? AppColors.slate),
            ),
          ),
        ],
      ),
    );
  }
}

class MobileCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final VoidCallback? onTap;
  final Color? leftBorder;

  const MobileCard({
    super.key,
    required this.child,
    this.padding,
    this.onTap,
    this.leftBorder,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: double.infinity,
        padding: padding ?? const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.border),
          boxShadow: [
            BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 2, offset: const Offset(0, 1)),
          ],
        ),
        child: child,
      ),
    );
  }
}
