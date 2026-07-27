package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdServerMetric;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WdServerMetricMapper extends BaseMapper<WdServerMetric> {
}
