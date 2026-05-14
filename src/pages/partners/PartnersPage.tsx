import { useEffect, useState } from "react";
import { Table, Card, Typography, Space, Tag, Badge, Button, Modal, Form, Input, Select, InputNumber, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { supabase } from "../../lib/supabase";

export const PartnersPage = () => {
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchPartners = async () => {
    const { data } = await supabase.from("partners").select("*").order("created_at", { ascending: false });
    setPartners(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchPartners(); }, []);

  const handleSave = async (values: any) => {
    setSaving(true);
    const { error } = await supabase.from("partners").insert(values);
    if (error) {
      message.error(error.message);
    } else {
      message.success("Partner added successfully");
      setModalOpen(false);
      form.resetFields();
      fetchPartners();
    }
    setSaving(false);
  };

  const handleStatusChange = async (id: string, status: string) => {
    await supabase.from("partners").update({ status }).eq("id", id);
    fetchPartners();
  };

  const columns = [
    { title: "Name", dataIndex: "name", render: (n: string) => <Typography.Text strong>{n}</Typography.Text> },
    { title: "Category", dataIndex: "category", render: (c: string) => <Tag>{c}</Tag> },
    {
      title: "Tier", dataIndex: "tier",
      render: (t: string) => <Tag color={{ basic: "default", basic_plus: "green", platinum: "gold" }[t as string]}>{t === "basic_plus" ? "Basic Plus" : t}</Tag>
    },
    { title: "Score", dataIndex: "quality_score", render: (s: number) => `${s ?? 0}/100` },
    { title: "Rate/Visit", dataIndex: "per_visit_rate", render: (r: number) => `Br ${r}` },
    {
      title: "Status", dataIndex: "status",
      render: (s: string, r: any) => (
        <Select value={s} size="small" style={{ width: 110 }}
          onChange={(v) => handleStatusChange(r.id, v)}
          options={[
            { label: "Active", value: "active" },
            { label: "Pending", value: "pending" },
            { label: "Inactive", value: "inactive" },
          ]}
        />
      )
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Space style={{ justifyContent: "space-between", width: "100%" }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Partner Facilities</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)} style={{ background: "#1B8A5A" }}>
          Add Partner
        </Button>
      </Space>

      <Card bordered={false}>
        <Table dataSource={partners} columns={columns} rowKey="id" loading={loading} />
      </Card>

      <Modal title="Add New Partner" open={modalOpen} onCancel={() => setModalOpen(false)} footer={null} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 16 }}>
          <Form.Item label="Facility Name" name="name" rules={[{ required: true }]}><Input /></Form.Item>
          <Space style={{ width: "100%" }} size={16}>
            <Form.Item label="Category" name="category" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={[
                { label: "🏋️ Gym", value: "gym" },
                { label: "🏊 Pool", value: "pool" },
                { label: "💆 Spa", value: "spa" },
                { label: "🎬 Cinema", value: "cinema" },
              ]} />
            </Form.Item>
            <Form.Item label="Tier" name="tier" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select options={[
                { label: "Basic", value: "basic" },
                { label: "Basic Plus", value: "basic_plus" },
                { label: "Platinum", value: "platinum" },
              ]} />
            </Form.Item>
          </Space>
          <Form.Item label="Address" name="address" rules={[{ required: true }]}><Input /></Form.Item>
          <Space style={{ width: "100%" }} size={16}>
            <Form.Item label="Per Visit Rate (ETB)" name="per_visit_rate" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item label="Quality Score (0-100)" name="quality_score" style={{ flex: 1 }}>
              <InputNumber min={0} max={100} style={{ width: "100%" }} />
            </Form.Item>
          </Space>
          <Space style={{ width: "100%" }} size={16}>
            <Form.Item label="Phone" name="phone" style={{ flex: 1 }}><Input /></Form.Item>
            <Form.Item label="Email" name="email" style={{ flex: 1 }}><Input /></Form.Item>
          </Space>
          <Form.Item label="Status" name="status" initialValue="pending">
            <Select options={[
              { label: "Pending", value: "pending" },
              { label: "Active", value: "active" },
            ]} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={saving} block style={{ background: "#1B8A5A" }}>
              Save Partner
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};
