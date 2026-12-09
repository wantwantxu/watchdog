// SPDX-License-Identifier: MIT

enum HealthStatus { normal, warning, critical, unknown }

HealthStatus statusOf(String value) {
  switch (value.toUpperCase()) {
    case 'NORMAL':
      return HealthStatus.normal;
    case 'WARNING':
      return HealthStatus.warning;
    case 'CRITICAL':
      return HealthStatus.critical;
    default:
      return HealthStatus.unknown;
  }
}

class JvmInfo {
  final String heap;
  final String oldGen;
  final String metaspace;
  final String gc;
  final String threads;
  final int deadlocks;

  const JvmInfo({
    required this.heap,
    required this.oldGen,
    required this.metaspace,
    required this.gc,
    required this.threads,
    this.deadlocks = 0,
  });
}

class ThreadPoolInfo {
  final String name;
  final int active;
  final int max;
  final int queue;
  final int rejected;

  const ThreadPoolInfo({
    required this.name,
    required this.active,
    required this.max,
    required this.queue,
    this.rejected = 0,
  });
}

class ApiInfo {
  final String method;
  final String url;
  final String qps;
  final String p99;
  final String rate;
  final HealthStatus status;

  const ApiInfo({
    required this.method,
    required this.url,
    required this.qps,
    required this.p99,
    required this.rate,
    required this.status,
  });
}

class AppInfo {
  final String id;
  final String name;
  final String code;
  final String group;
  final String env;
  final HealthStatus status;
  final double cpu;
  final double mem;
  final int p99;
  final int avgRt;
  final double successRate;
  final String heartbeat;
  final int alerts;
  final String owner;
  final String stack;
  final String ip;
  final bool enabled;
  final JvmInfo jvm;
  final ThreadPoolInfo threadPool;
  final List<ApiInfo> apis;
  final List<String> deps;

  const AppInfo({
    required this.id,
    required this.name,
    required this.code,
    required this.group,
    required this.env,
    required this.status,
    required this.cpu,
    required this.mem,
    required this.p99,
    required this.avgRt,
    required this.successRate,
    required this.heartbeat,
    required this.alerts,
    required this.owner,
    required this.stack,
    required this.ip,
    required this.enabled,
    required this.jvm,
    required this.threadPool,
    required this.apis,
    required this.deps,
  });
}

class ServerInfo {
  final String hostname;
  final String ip;
  final String os;
  final HealthStatus status;
  final double cpu;
  final double mem;
  final double disk;
  final String load;

  const ServerInfo({
    required this.hostname,
    required this.ip,
    required this.os,
    required this.status,
    required this.cpu,
    required this.mem,
    required this.disk,
    required this.load,
  });
}

class DatabaseInfo {
  final String id;
  final String name;
  final String engine;
  final String app;
  final HealthStatus status;
  final String instConn;
  final String slowSql;
  final String avgSql;
  final String replLag;
  final String lockWaits;
  final String space;
  final String poolType;
  final String poolActive;
  final String poolWait;
  final String poolPending;

  const DatabaseInfo({
    required this.id,
    required this.name,
    required this.engine,
    required this.app,
    required this.status,
    required this.instConn,
    required this.slowSql,
    required this.avgSql,
    required this.replLag,
    required this.lockWaits,
    required this.space,
    required this.poolType,
    required this.poolActive,
    required this.poolWait,
    required this.poolPending,
  });
}

class MiddlewareInfo {
  final String type;
  final String name;
  final HealthStatus status;
  final String k1;
  final String k2;
  final String k3;

  const MiddlewareInfo({
    required this.type,
    required this.name,
    required this.status,
    required this.k1,
    required this.k2,
    required this.k3,
  });
}

class ProbeInfo {
  final String id;
  final String name;
  final String method;
  final String url;
  final String rate;
  final String p99;
  final HealthStatus status;
  final String assertExpr;

  const ProbeInfo({
    required this.id,
    required this.name,
    required this.method,
    required this.url,
    required this.rate,
    required this.p99,
    required this.status,
    required this.assertExpr,
  });
}

class SpanInfo {
  final String svc;
  final String op;
  final int dur;
  final int start;
  final String status;
  final String tag;

  const SpanInfo({
    required this.svc,
    required this.op,
    required this.dur,
    required this.start,
    required this.status,
    required this.tag,
  });
}

class TraceInfo {
  final String traceId;
  final String api;
  final HealthStatus status;
  final int duration;
  final String time;
  final List<SpanInfo> spans;

  const TraceInfo({
    required this.traceId,
    required this.api,
    required this.status,
    required this.duration,
    required this.time,
    required this.spans,
  });
}

class DqRuleInfo {
  final String id;
  final String name;
  final String type;
  final HealthStatus status;
  final String target;
  final String field;
  final String techTag;
  final String bizConclusion;
  final String desc;
  final Map<String, dynamic> payload;

  const DqRuleInfo({
    required this.id,
    required this.name,
    required this.type,
    required this.status,
    required this.target,
    required this.field,
    required this.techTag,
    required this.bizConclusion,
    required this.desc,
    required this.payload,
  });
}

class AlertInfo {
  final String id;
  final String title;
  final HealthStatus severity;
  final String app;
  final String target;
  final int count;
  final String duration;
  String status;
  String assignee;
  final String time;
  final List<String> timeline;
  final List<String> notes;

  AlertInfo({
    required this.id,
    required this.title,
    required this.severity,
    required this.app,
    required this.target,
    required this.count,
    required this.duration,
    required this.status,
    required this.assignee,
    required this.time,
    required this.timeline,
    List<String>? notes,
  }) : notes = notes ?? [];
}

class IntegrationInfo {
  final String id;
  final String name;
  final String type;
  final String role;
  final HealthStatus status;
  final String latency;
  final bool isViz;

  const IntegrationInfo({
    required this.id,
    required this.name,
    required this.type,
    required this.role,
    required this.status,
    required this.latency,
    this.isViz = false,
  });
}

class ChannelInfo {
  final String id;
  final String name;
  bool enabled;

  ChannelInfo({required this.id, required this.name, required this.enabled});
}

class AuditLogInfo {
  final String time;
  final String user;
  final String text;

  const AuditLogInfo({required this.time, required this.user, required this.text});
}
