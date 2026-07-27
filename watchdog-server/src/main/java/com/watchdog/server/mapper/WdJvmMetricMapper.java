package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdJvmMetric;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WdJvmMetricMapper extends BaseMapper<WdJvmMetric> {
}
