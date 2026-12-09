// SPDX-License-Identifier: MIT
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/models/models.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

class AlertActionSheet extends StatefulWidget {
  final AlertInfo alert;
  const AlertActionSheet({super.key, required this.alert});

  @override
  State<AlertActionSheet> createState() => _AlertActionSheetState();
}

class _AlertActionSheetState extends State<AlertActionSheet> {
  final _noteController = TextEditingController();

  @override
  void dispose() {
    _noteController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    final alert = widget.alert;
    return _BottomSheetScaffold(
      title: '告警处置 · ${alert.id}',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(alert.title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.slate, height: 1.4)),
          const SizedBox(height: 6),
          Text('${alert.app} · ${alert.target}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
          const SizedBox(height: 12),
          Row(
            children: [
              StatusBadge(status: alert.severity),
              const SizedBox(width: 6),
              Text('当前状态: ${alert.status} · 处理人: ${alert.assignee}', style: const TextStyle(fontSize: 11, color: AppColors.slate500)),
            ],
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: _ActionButton(
                  icon: Icons.check_circle_outline,
                  label: '认领处理',
                  color: AppColors.blue,
                  onTap: () {
                    model.acknowledgeAlert(alert.id);
                    _done(context, '告警已认领');
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _ActionButton(
                  icon: Icons.person_outline,
                  label: '分派给张伟',
                  color: AppColors.amber,
                  onTap: () {
                    model.assignAlert(alert.id, '张伟');
                    _done(context, '已分派给张伟');
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _ActionButton(
                  icon: Icons.task_alt,
                  label: '关闭告警',
                  color: AppColors.emerald,
                  onTap: () {
                    model.closeAlert(alert.id);
                    _done(context, '告警已关闭');
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          const Text('添加处置备注', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slate)),
          const SizedBox(height: 6),
          TextField(
            controller: _noteController,
            maxLines: 2,
            decoration: InputDecoration(
              hintText: '输入处置进展...',
              hintStyle: const TextStyle(fontSize: 11, color: AppColors.slate400),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: AppColors.border)),
              contentPadding: const EdgeInsets.all(10),
            ),
            style: const TextStyle(fontSize: 11),
          ),
          const SizedBox(height: 8),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () {
                model.addAlertNote(alert.id, _noteController.text);
                _done(context, '备注已添加');
              },
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.blue, foregroundColor: Colors.white, padding: const EdgeInsets.symmetric(vertical: 10)),
              child: const Text('提交备注', style: TextStyle(fontSize: 12)),
            ),
          ),
          if (alert.timeline.isNotEmpty) ...[
            const SizedBox(height: 16),
            const Text('处置时间线', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slate)),
            const SizedBox(height: 6),
            ...alert.timeline.map((t) => Padding(
                  padding: const EdgeInsets.symmetric(vertical: 3),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Icon(Icons.circle, size: 5, color: AppColors.blue),
                      const SizedBox(width: 6),
                      Expanded(child: Text(t, style: const TextStyle(fontSize: 10, color: AppColors.slate500))),
                    ],
                  ),
                )),
          ],
        ],
      ),
    );
  }

  void _done(BuildContext context, String message) {
    Navigator.of(context).pop();
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message), duration: const Duration(seconds: 2)));
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;
  const _ActionButton({required this.icon, required this.label, required this.color, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(color: color.withOpacity(0.08), borderRadius: BorderRadius.circular(8), border: Border.all(color: color.withOpacity(0.25))),
        child: Column(
          children: [
            Icon(icon, size: 18, color: color),
            const SizedBox(height: 3),
            Text(label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: color)),
          ],
        ),
      ),
    );
  }
}

class AppFilterSheet extends StatelessWidget {
  const AppFilterSheet({super.key});

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    return _BottomSheetScaffold(
      title: '选择应用',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          _FilterOption(
            label: '全部应用 (${model.apps.length})',
            selected: model.selectedAppId == 'ALL',
            onTap: () {
              model.setApp('ALL');
              Navigator.pop(context);
            },
          ),
          ...model.apps.map((app) => _FilterOption(
                label: '${app.name} (${app.code})',
                selected: model.selectedAppId == app.id,
                onTap: () {
                  model.setApp(app.id);
                  Navigator.pop(context);
                },
              )),
        ],
      ),
    );
  }
}

class _FilterOption extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;
  const _FilterOption({required this.label, required this.selected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 11),
        decoration: BoxDecoration(
          color: selected ? AppColors.blueLight : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Expanded(child: Text(label, style: TextStyle(fontSize: 12, fontWeight: selected ? FontWeight.bold : FontWeight.normal, color: selected ? AppColors.blue : AppColors.slate))),
            if (selected) const Icon(Icons.check, size: 16, color: AppColors.blue),
          ],
        ),
      ),
    );
  }
}

class SearchSheet extends StatefulWidget {
  const SearchSheet({super.key});

  @override
  State<SearchSheet> createState() => _SearchSheetState();
}

class _SearchSheetState extends State<SearchSheet> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    final q = _controller.text.toLowerCase().trim();
    final matches = q.isEmpty
        ? <AppInfo>[]
        : model.apps.where((a) => a.name.toLowerCase().contains(q) || a.code.toLowerCase().contains(q) || a.ip.contains(q)).toList();

    return _BottomSheetScaffold(
      title: '全局搜索',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          TextField(
            controller: _controller,
            autofocus: true,
            onChanged: (_) => setState(() {}),
            decoration: InputDecoration(
              hintText: '搜索应用、IP、接口...',
              prefixIcon: const Icon(Icons.search, size: 18, color: AppColors.slate400),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: AppColors.border)),
              contentPadding: const EdgeInsets.symmetric(vertical: 10),
            ),
            style: const TextStyle(fontSize: 12),
          ),
          const SizedBox(height: 10),
          if (q.isNotEmpty && matches.isEmpty)
            const Padding(padding: EdgeInsets.all(16), child: Text('未找到匹配结果', style: TextStyle(fontSize: 12, color: AppColors.slate400))),
          ...matches.map((app) => GestureDetector(
                onTap: () => Navigator.pop(context),
                child: Container(
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  child: Row(
                    children: [
                      const Icon(Icons.apps_outlined, size: 16, color: AppColors.blue),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(app.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.slate)),
                            Text('${app.code} · ${app.ip}', style: const TextStyle(fontSize: 10, color: AppColors.slate400)),
                          ],
                        ),
                      ),
                      StatusBadge(status: app.status),
                    ],
                  ),
                ),
              )),
        ],
      ),
    );
  }
}

class AddAppSheet extends StatefulWidget {
  const AddAppSheet({super.key});

  @override
  State<AddAppSheet> createState() => _AddAppSheetState();
}

class _AddAppSheetState extends State<AddAppSheet> {
  final _name = TextEditingController(text: '营销优惠券服务');
  final _code = TextEditingController(text: 'coupon-promo-svc');
  final _group = TextEditingController(text: '营销域');
  final _owner = TextEditingController(text: '陈默');

  @override
  void dispose() {
    _name.dispose();
    _code.dispose();
    _group.dispose();
    _owner.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final model = context.watch<AppModel>();
    return _BottomSheetScaffold(
      title: '接入新应用',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          _Field(label: '应用名称', controller: _name),
          _Field(label: '应用标识 Code', controller: _code),
          _Field(label: '业务域', controller: _group),
          _Field(label: '负责人', controller: _owner),
          const SizedBox(height: 8),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () {
                model.addApp(name: _name.text, code: _code.text, group: _group.text, owner: _owner.text);
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('应用 [${_name.text}] 已成功接入'), duration: const Duration(seconds: 2)));
              },
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.blue, foregroundColor: Colors.white, padding: const EdgeInsets.symmetric(vertical: 11)),
              child: const Text('确认接入', style: TextStyle(fontSize: 12)),
            ),
          ),
        ],
      ),
    );
  }
}

class _Field extends StatelessWidget {
  final String label;
  final TextEditingController controller;
  const _Field({required this.label, required this.controller});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: TextField(
        controller: controller,
        decoration: InputDecoration(
          labelText: label,
          labelStyle: const TextStyle(fontSize: 11, color: AppColors.slate500),
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: AppColors.border)),
          contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
        ),
        style: const TextStyle(fontSize: 12),
      ),
    );
  }
}

class _BottomSheetScaffold extends StatelessWidget {
  final String title;
  final Widget child;
  const _BottomSheetScaffold({required this.title, required this.child});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(color: Colors.white, borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 40,
            height: 4,
            margin: const EdgeInsets.only(top: 10),
            decoration: BoxDecoration(color: const Color(0xFFCBD5E1), borderRadius: BorderRadius.circular(2)),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              children: [
                Expanded(child: Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.slate))),
                IconButton(icon: const Icon(Icons.close, size: 18, color: AppColors.slate400), onPressed: () => Navigator.pop(context)),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: child,
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }
}
