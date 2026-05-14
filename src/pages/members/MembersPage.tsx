import { useEffect, useState } from "react";
import { Table, Card, Typography, Space, Avatar, Badge, Input } from "antd";
import { supabase } from "../../lib/supabase";
import dayjs from "dayjs";

export const MembersPage = () => {
  const [members, setMembers] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("profiles").select("*").eq("role", "member").order("created_at", { ascending: false })
      .then(({ data }) => {
        setMembers(data ?? []);
        setFiltered(data ?? []);
        setLoading(false);
      });
  }, []);

  const onSearch = (value: string) => {
    setFiltered(members.filter(m =>
      m.full_name?.toLowerCase().includes(value.toLowerCase()) ||
      m.phone?.includes(value) ||
      m.email?.toLowerCase().includes(value.toLowerCase())
    ));
  };

  const columns = [
    {
      title: "Member",
      render: (_: any, r: any) => (
        <Space>
          <Avatar style={{ background: "#1B8A5A" }}>{r.full_name?.[0]?.toUpperCase()}</Avatar>
          <Space direction="vertical" size={0}>
            <Typography.Text strong>{r.full_name}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>{r.phone}</Typography.Text>
          </Space>
        </Space>
      ),
    },
    { title: "Member Code", dataIndex: "member_code", render: (c: string) => <Typography.Text code>{c}</Typography.Text> },
    { title: "Email", dataIndex: "email", render: (e: string) => e || "—" },
    { title: "Status", dataIndex: "is_active", render: (a: boolean) => <Badge status={a ? "success" : "error"} text={a ? "Active" : "Inactive"} /> },
    { title: "Joined", dataIndex: "created_at", render: (d: string) => dayjs(d).format("MMM D, YYYY") },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>Members</Typography.Title>
      <Card bordered={false}>
        <Input.Search placeholder="Search by name, phone or email..." style={{ marginBottom: 16, maxWidth: 360 }} onSearch={onSearch} allowClear onChange={(e) => !e.target.value && setFiltered(members)} />
        <Table dataSource={filtered} columns={columns} rowKey="id" loading={loading} />
      </Card>
    </Space>
  );
};
