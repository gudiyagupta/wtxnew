'use client';
import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Row,
  Spinner,
} from 'react-bootstrap';
import { Trash, Plus, RefreshCw } from 'lucide-react';
import { useQuery, useMutation } from '@apollo/client';
import { useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import {
  ADD_PROMPT,
  DELETE_PROMPT,
  GET_PROMPTS,
  TOGGLE_AI,
} from 'apps/seller/graphql/mutation/alby';
import { ALBY_URL } from 'apps/seller/constants';
import { GET_PRODUCT_DETAILS } from 'apps/seller/graphql';
import './prompt-setting.css';

interface Prompt {
  _id?: string;
  prompt: string;
  response: string;
  description?: string;
}


const AIManagement = () => {
  const [showModal, setShowModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [description, setDescription] = useState('');

  // Separate loading states
  const [generating, setGenerating] = useState(false);
  const [deleting, setDeleting] = useState<{ [key: string]: boolean }>({});
  const [adding, setAdding] = useState<{ [key: string]: boolean }>({});
  const [savingPrompt, setSavingPrompt] = useState(false);
  const [toggleprompt,settoggleprompt]=useState(false)

  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [suggestions, setSuggestions] = useState<Prompt[]>([]);
  const [currentSellerId, setCurrentSellerId] = useState<any>(null);

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSellerId(getToken);
    }
  }, []);
  



  // GraphQL hooks
  const { data, loading, error, refetch } = useQuery(GET_PROMPTS, {
    variables: { productId: id },
    fetchPolicy: 'network-only',
  });
    const { data: getProductDetails,refetch:getproduct} = useQuery(GET_PRODUCT_DETAILS, {
    variables: {
      sellerId: currentSellerId,
      productId: id,
    },
    fetchPolicy: 'network-only',
    skip: !currentSellerId || !id,
  });

  const [toggleAI] = useMutation(TOGGLE_AI);
  const [addPrompt] = useMutation(ADD_PROMPT);
  const [deletePrompt] = useMutation(DELETE_PROMPT);
    useEffect(() => {
    if (getProductDetails) {
      settoggleprompt(getProductDetails.getProductDetailsById.data?.aiPromptManagement);
    }
  }, [getProductDetails]);

  // Save Custom Prompt
  const handleSavePrompt = async () => {
    if (!newQuestion || !newAnswer) {
      toast.error('Both question and answer are required.');
      return;
    }

    try {
      setSavingPrompt(true);
      const { data } = await addPrompt({
        variables: {
          input: {
            prompt: newQuestion,
            response: newAnswer,
            productId: id,
            description,
            userId: currentSellerId,
          },
        },
      });

      if (data?.addPrompt?.success) {
        toast.success(data.addPrompt.message);
        setNewQuestion('');
        setNewAnswer('');
        setShowModal(false);
        refetch();
      } else {
        toast.error(data?.addPrompt?.message);
      }
    } catch (err) {
      toast.error('Something went wrong while adding prompt.');
      console.error(err);
    } finally {
      setSavingPrompt(false);
    }
  };

  // Delete Prompt
  const handleDeletePrompt = async (promptId: string) => {
    try {
      setDeleting((prev) => ({ ...prev, [promptId]: true }));
      const { data } = await deletePrompt({ variables: { promptId } });

      if (data?.deletePrompt?.success) {
        toast.success(data.deletePrompt.message);
        refetch();
      } else {
        toast.error(data?.deletePrompt?.message);
      }
    } catch (err) {
      toast.error('Something went wrong while deleting prompt.');
      console.error(err);
    } finally {
      setDeleting((prev) => ({ ...prev, [promptId]: false }));
    }
  };

  // Generate New Prompts (REST API)
  const handleGeneratePrompts = async () => {
    if (!description) {
      toast.error('Please enter product description first.');
      return;
    }
    try {
      setGenerating(true);
      const res = await fetch(
        `${ALBY_URL}generate_qa`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description }),
        }
      );
      const generated = await res.json();
      if (generated?.qas) {
        const formatted = generated?.qas?.map((g: any) => ({
          prompt: g.question,
          response: g.answer,
        }));
        setSuggestions(formatted);
        toast.success('AI suggestions generated successfully!');
      } else {
        toast.error('No suggestions generated.');
      }
    } catch (err) {
      toast.error('Error generating prompts.');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  // Add suggestion into DB
  const handleAddSuggestion = async (sug: Prompt) => {
   const {data}= await addPrompt({
      variables: {
        input: {
          prompt: sug.prompt,
          response: sug.response,
          productId: id,
          description: sug.description,
          userId: currentSellerId,
        },
      },
    });
     if (data?.addPrompt?.success) {
    setSuggestions((prev) => prev?.filter((s) => s?.prompt !== sug?.prompt));
    refetch();
     }
     else{
      toast.error(data?.addPrompt?.message)
     }
  };

  const prompts: Prompt[] = data?.getPromptsByProductId?.data || [];

  return (
    <Container fluid className="p-4 ai-management">
      <Card className="shadow-sm border-0 rounded-3 ai-management__card">
        <Card.Body className="p-4">
          {/* Header */}
          <Row className="align-items-center mb-3 ai-management__header">
            <Col xs={12} md={6} className="ai-management__column">
              <h5 className="fw-bold mb-0">AI Prompt Management</h5>
            </Col>
            <Col
              xs={12}
              md={6}
              className="d-flex justify-content-md-end justify-content-start mt-2 mt-md-0 ai-management__toggle"
            >
              <Form.Check
                type="switch"
                id="enable-switch"
                label="Enable/Disable"
                checked={toggleprompt}
                className="fw-semibold ai-management__toggle-check"
                onChange={async (e) => {
                  try {
                    const { data } = await toggleAI({
                      variables: { toggle: e.target.checked ,
                        productId:id
                      },
                    });
                    if (data?.toggleAIPromptManagement?.success) {
                      toast.success(data.toggleAIPromptManagement.message);
                      getproduct()
                    } else {
                      toast.error(data?.toggleAIPromptManagement?.message);
                    }
                  } catch {
                    toast.error('Something went wrong while updating.');
                  }
                }}
              />
            </Col>
          </Row>

          {/* Product Description */}
          <div className="mb-4 mt-1 ai-management__description">
            <h5 className="fw-semibold mb-1">Tell us about your product</h5>
            <Form.Control
              as="textarea"
              rows={4}
              className="bg-light border rounded-3 p-2 mt-1"
              placeholder="Tell us about your product"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Row className="ai-management__content-row">
            {/* Left Section - Your Prompts */}
            <Col xs={12} md={6} className="pe-md-3 mb-4 mb-md-0 ai-management__column">
              <div className="d-flex justify-content-between align-items-center mb-3 ai-management__section-header">
                <h5 className="fw-semibold mb-0">Your Product Prompts</h5>
                <button
                  className="btn_dark_blue"
                  onClick={() => setShowModal(true)}
                  style={{ fontSize: '0.8rem', padding: '0.40rem 0.6rem' }}
                >
                  <Plus size={14} /> Add Custom Prompt
                </button>
              </div>

              {loading && <p>Loading prompts...</p>}
              {error && <p className="text-danger">Error loading prompts</p>}

              {!loading && prompts.length === 0 && (
                <p className="text-muted small">No prompts added yet.</p>
              )}

              {prompts?.map((prompt, i) => (
                <Card
                  key={prompt._id || i}
                  className="mb-3 border-0 rounded-3 ai-management__prompt-card"
                >
                  <Card.Body className="p-3 ai-management__card-body">
                    <div className="ai-management__card-text">
                      <h6 className="fw-semibold">{prompt.prompt}</h6>
                      <p className="text-muted mb-0 small">
                        {prompt.response}
                      </p>
                    </div>
                    <div className="d-flex gap-2 ms-3 ai-management__actions">
                      <Button
                        size="sm"
                        variant="link"
                        className="p-1 text-danger"
                        disabled={deleting[prompt._id || '']}
                          onClick={() =>
                            prompt._id && handleDeletePrompt(prompt._id)
                          }
                        >
                          {deleting[prompt._id || ''] ? (
                            <Spinner animation="border" size="sm" />
                          ) : (
                            <Trash size={16} />
                          )}
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </Col>

            {/* Right Section - Suggestions */}
            <Col xs={12} md={6} className="ps-md-3 ai-management__column">
              <div className="d-flex justify-content-between align-items-center mb-3 ai-management__section-header">
                <h5 className="fw-semibold mb-0">AI Prompt Suggestions</h5>
                <button
                  className="btn_light_blue d-flex align-items-center gap-1"
                  onClick={handleGeneratePrompts}
                  disabled={generating}
                >
                  {generating ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <>
                      <RefreshCw size={14} /> Generate New Prompts
                    </>
                  )}
                </button>
              </div>

              {suggestions.length === 0 && !generating && (
                <p className="text-muted small">
                  Click "Generate New Prompts" to get suggestions.
                </p>
              )}

              {suggestions?.map((sug, i) => (
                <Card key={i} className="mb-3 border-0 rounded-3 bg-light ai-management__suggestion-card">
                  <Card.Body className="p-3 d-flex justify-content-between align-items-start ai-management__card-body">
                    <div className="ai-management__card-text">
                      <h6 className="fw-semibold">{sug.prompt}</h6>
                      <p className="text-muted mb-2 small">{sug.response}</p>
                    </div>
                    <button
                      className="btn_light_blue d-flex align-items-center gap-1 ai-management__actions"
                      disabled={adding[sug.prompt]}
                      onClick={() => handleAddSuggestion(sug)}
                    >
                      <>
                        <Plus size={14} /> Add Prompt
                      </>
                    </button>
                  </Card.Body>
                </Card>
              ))}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Add Custom Prompt Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Custom Prompt</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Custom Prompt Question</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter question"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Custom Prompt Answer</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter answer"
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn_dark_blue"
            onClick={handleSavePrompt}
            disabled={savingPrompt}
          >
            {savingPrompt ? (
              <Spinner animation="border" size="sm" />
            ) : (
              'Save Prompt'
            )}
          </button>
          <button
            className="btn_light_blue"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AIManagement;
