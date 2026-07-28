package com.watchdog.server.config;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.watchdog.server.entity.WdAlertRule;
import com.watchdog.server.mapper.WdAlertRuleMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * 启动时初始化默认告警规则。
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final WdAlertRuleMapper alertRuleMapper;

    @Override
    public void run(ApplicationArguments args) {
        ensureRule("default-target-fail", "TARGET", 3);
        ensureRule("default-instance-offline", "INSTANCE", 1);
    }

    private void ensureRule(String name, String scopeType, int failTimes) {
        Long count = alertRuleMapper.selectCount(new LambdaQueryWrapper<WdAlertRule>()
                .eq(WdAlertRule::getName, name));
        if (count != null && count > 0) {
            return;
        }
        WdAlertRule rule = new WdAlertRule();
        rule.setName(name);
        rule.setScopeType(scopeType);
        rule.setFailTimes(failTimes);
        rule.setAlertLevel("ERROR");
        rule.setEnabled(1);
        alertRuleMapper.insert(rule);
    }
}
