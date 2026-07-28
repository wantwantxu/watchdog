package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdServerMetric;
import org.apache.ibatis.annotations.Mapper;

/**
 * 服务器指标表 Mapper。
 */
@Mapper
public interface WdServerMetricMapper extends BaseMapper<WdServerMetric> {
}
