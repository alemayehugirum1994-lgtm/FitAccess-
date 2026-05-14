import { useEffect, useState } from "react";
import { Card, Col, Row, Statistic, Table, Tag, Typography, Space } from "antd";
import { UserOutlined, ShopOutlined, CheckCircleOutlined, DollarOutlined } from "@ant-design/icons";
import { supabase } from "../../lib/supabase";
import dayjs from "dayjs";

export const DashboardPage = () => {
  const [stats, setStats] = useState({ members: 0, subscriptions: 0, partners: 0 });
  const [checkins, setCheckins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [members, subs, partners, recentCheckins] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "member"),
        supabase.from("subscriptions").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("partners").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("checkins").select("*, partners(name), profiles(full_name, member_code)").order("checked_in_at", { ascending: false }).limit(8),
      ]);
      setStats({
        members: members.count ?? 0,
        subscriptions: subs.count ?? 0,
        partners: partners.count ?? 0,
      });
      setCheckins(recentCheckins.data ?? []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const columns = [
    {
      title: "Member",
      render: (_: any, r: any) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{r.profiles?.full_name}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 11 }}>{r.profiles?.member_code}</Typography.Text>
        </Space>
      ),
    },
    { title: "Facility", render: (_: any, r: any) => r.partners?.name },
    { title: "Time", dataIndex: "checked_in_at", render: (v: string) => dayjs(v).format("MMM D, HH:mm") },
    { title: "Status", render: () => <Tag color="green">Checked In</Tag> },
  ];

  return (
    <Space direction="vertical" size={24} style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>Dashboard</Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ background: "linear-gradient(135deg, #1B8A5A, #146644)", border: "none" }}>
            <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Total Members</span>} value={stats.members} prefix={<UserOutlined style={{ color: "white" }} />} valueStyle={{ color: "white", fontWeight: 700 }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ background: "linear-gradient(135deg, #FF6B35, #D4520A)", border: "none" }}>
            <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Active Subscriptions</span>} value={stats.subscriptions} prefix={<CheckCircleOutlined style={{ color: "white" }} />} valueStyle={{ color: "white", fontWeight: 700 }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ background: "linear-gradient(135deg, #D4A017, #A07810)", border: "none" }}>
            <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Active Partners</span>} value={stats.partners} prefix={<ShopOutlined style={{ color: "white" }} />} valueStyle={{ color: "white", fontWeight: 700 }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ background: "linear-gradient(135deg, #534AB7, #3C3489)", border: "none" }}>
            <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Est. Revenue (ETB)</span>} value="0" prefix={<DollarOutlined style={{ color: "white" }} />} valueStyle={{ color: "white", fontWeight: 700 }} />
          </Card>
        </Col>
      </Row>
      <Card title="Recent Check-ins" bordered={false}>
        <Table dataSource={checkins} columns={columns} rowKey="id" pagination={false} size="small" loading={loading} />
      </Card>
    </Space>
  );
};
