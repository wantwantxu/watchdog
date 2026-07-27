package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdAlertRule;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WdAlertRuleMapper extends BaseMapper<WdAlertRule> {
}
