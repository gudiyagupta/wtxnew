// 'use client';
// import React, { useState } from 'react';
// import {
//   Button,
//   Card,
//   Col,
//   Container,
//   Form,
//   Modal,
//   Row,
// } from 'react-bootstrap';
// import { Trash, Plus, RefreshCw } from 'lucide-react';

// interface Prompt {
//   id: number;
//   question: string;
//   answer: string;
// }

// const AIManagement: React.FC = () => {
//   const [customPrompts, setCustomPrompts] = useState<Prompt[]>([
//     {
//       id: 1,
//       question: 'What devices are compatible with these headphones?',
//       answer:
//         'These headphones are compatible with all Bluetooth-enabled devices including smartphones, tablets, laptops, and smart TVs.',
//     },
//     {
//       id: 2,
//       question: 'How long does the battery last on a single charge?',
//       answer:
//         'The battery provides up to 30 hours of continuous playback with ANC off, or 20 hours with Active Noise Cancellation enabled.',
//     },
//   ]);

//   const suggestions: Prompt[] = [
//     {
//       id: 3,
//       question: 'What accessories come with this product?',
//       answer:
//         'Included in the box: Premium carrying case, USB-C charging cable, 3.5mm audio cable for wired use, airplane adapter.',
//     },
//     {
//       id: 4,
//       question: 'Which season is best to store this product?',
//       answer:
//         'Store in a cool, dry place year-round. Avoid extreme temperatures.',
//     },
//     {
//       id: 5,
//       question: 'What do users typically buy along with this product?',
//       answer:
//         'Popular add-ons include: Bluetooth transmitter for older devices, premium carrying case upgrade, and wireless charging pad.',
//     },
//   ];

//   // Modal state
//   const [showModal, setShowModal] = useState(false);
//   const [newQuestion, setNewQuestion] = useState('');
//   const [newAnswer, setNewAnswer] = useState('');

//   const handleSavePrompt = () => {
//     if (!newQuestion || !newAnswer) return;
//     setCustomPrompts((prev) => [
//       ...prev,
//       { id: Date.now(), question: newQuestion, answer: newAnswer },
//     ]);
//     setNewQuestion('');
//     setNewAnswer('');
//     setShowModal(false);
//   };

//   return (
//     <Container fluid className="p-4 ">
//       <Card className="shadow-sm border-0 rounded-3">
//         <Card.Body className="p-4">
//           {/* Header */}
//           <Row className="align-items-center mb-3">
//             <Col xs={12} md={6}>
//               <h5 className="fw-bold mb-0">AI Prompt Management</h5>
//             </Col>
//             <Col
//               xs={12}
//               md={6}
//               className="d-flex justify-content-md-end justify-content-start mt-2 mt-md-0"
//             >
//               <Form.Check
//                 type="switch"
//                 id="enable-switch"
//                 label="Enable/Disable"
//                 className="fw-semibold"
//               />
//             </Col>
//           </Row>

//           {/* Product Info */}
//           <div className="mb-4 mt-1">
//             <h5 className="fw-semibold mb-1">Tell us about your product</h5>
//             <Form.Control
//               as="textarea"
//               rows={4}
//               className="bg-light border rounded-3 p-2 mt-1"
//               placeholder='Tell us about your product'
              
//             />
//           </div>

//           <Row>
//             {/* Left Section - Your Prompts */}
//             <Col xs={12} md={6} className="pe-md-3 mb-4 mb-md-0">
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h5 className="fw-semibold mb-0">Your Product Prompts</h5>
//                 <button
//                   className="btn_dark_blue"
//                   onClick={() => setShowModal(true)}
//                   style={{ fontSize: '0.8rem', padding: '0.40rem 0.6rem' }}
//                 >
//                   <Plus size={14} /> Add Custom Prompt
//                 </button>
//               </div>

//               {customPrompts.map((prompt) => (
//                 <Card
//                   key={prompt.id}
//                   className="mb-3 border-0 rounded-3 "
//                 >
//                   <Card.Body className="p-3">
//                     <div className="d-flex justify-content-between align-items-start">
//                       <div>
//                         <h6 className="fw-semibold">{prompt.question}</h6>
//                         <p className="text-muted mb-0 small">{prompt.answer}</p>
//                       </div>
//                       <div className="d-flex gap-2 ms-3">
//                         <Button
//                           size="sm"
//                           variant="link"
//                           className="p-1 text-danger"
//                         >
//                           <Trash size={16} />
//                         </Button>
//                       </div>
//                     </div>
//                   </Card.Body>
//                 </Card>
//               ))}
//             </Col>

//             {/* Right Section - Suggestions */}
//             <Col xs={12} md={6} className="ps-md-3">
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h5 className="fw-semibold mb-0">AI Prompt Suggestions</h5>
//                 <button className="btn_light_blue d-flex align-items-center gap-1 ">
//                   <RefreshCw size={14} /> Generate New Prompts
//                 </button>
//               </div>

//               {suggestions.map((sug) => (
//                 <Card key={sug.id} className="mb-3 border-0 rounded-3 bg-light">
//                   <Card.Body className="p-3 d-flex justify-content-between align-items-start">
//                     <div>
//                       <h6 className="fw-semibold">{sug.question}</h6>
//                       <p className="text-muted mb-2 small">{sug.answer}</p>
//                     </div>
//                     <button className="btn_light_blue d-flex align-items-center gap-1 ">
//                       <Plus size={14} /> Add Prompt
//                     </button>
//                   </Card.Body>
//                 </Card>
//               ))}
//             </Col>
//           </Row>
//         </Card.Body>
//       </Card>

//       {/* Add Custom Prompt Modal */}
//       <Modal show={showModal} onHide={() => setShowModal(false)} centered>
//         <Modal.Header closeButton>
//           <Modal.Title>Add Custom Prompt</Modal.Title>
//         </Modal.Header>
//         <Modal.Body>
//           <Form>
//             <Form.Group className="mb-3">
//               <Form.Label>Custom Prompt Question</Form.Label>
//               <Form.Control
//                 type="text"
//                 placeholder="Enter question"
//                 value={newQuestion}
//                 onChange={(e) => setNewQuestion(e.target.value)}
//               />
//             </Form.Group>
//             <Form.Group>
//               <Form.Label>Custom Prompt Answer</Form.Label>
//               <Form.Control
//                 as="textarea"
//                 rows={3}
//                 placeholder="Enter answer"
//                 value={newAnswer}
//                 onChange={(e) => setNewAnswer(e.target.value)}
//               />
//             </Form.Group>
//           </Form>
//         </Modal.Body>
//         <Modal.Footer>
//           <button className="btn_dark_blue" onClick={handleSavePrompt}>
//             Save Prompt
//           </button>
//           <button
//             className="btn_light_blue"
//             onClick={() => setShowModal(false)}
//           >
//             Cancel
//           </button>
//         </Modal.Footer>
//       </Modal>
//     </Container>
//   );
// };

// export default AIManagement;
'use client';
import React, { useState } from 'react';
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Row,
} from 'react-bootstrap';
import { Trash, Plus, RefreshCw } from 'lucide-react';
import { useQuery, useMutation, gql } from '@apollo/client';

// ================= GraphQL ================= //
const TOGGLE_AI = gql`
  mutation ToggleAIPromptManagement($toggle: Boolean!) {
    toggleAIPromptManagement(toggle: $toggle) {
      success
      message
    }
  }
`;

const ADD_PROMPT = gql`
  mutation AddPrompt($input: AddPromptInput!) {
    addPrompt(input: $input) {
      success
      message
      data {
        _id
        prompt
        response
        productId
      }
    }
  }
`;

const DELETE_PROMPT = gql`
  mutation DeletePrompt($promptId: String!) {
    deletePrompt(promptId: $promptId) {
      success
      message
    }
  }
`;

const GET_PROMPTS = gql`
  query Data($productId: String!) {
    getPromptsByProductId(productId: $productId) {
      success
      message
      data {
        _id
        prompt
        response
        productId
      }
    }
  }
`;

// ================= Component ================= //
interface Prompt {
  _id?: string;
  prompt: string;
  response: string;
}

interface AIManagementProps {
  productId: string;
}

const AIManagement: React.FC<AIManagementProps> = ({ productId }) => {
  const [showModal, setShowModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [description, setDescription] = useState('');

  const [suggestions, setSuggestions] = useState<Prompt[]>([]);

  // GraphQL hooks
  const { data, loading, error, refetch } = useQuery(GET_PROMPTS, {
    variables: { productId },
    fetchPolicy: 'network-only',
  });

  const [toggleAI] = useMutation(TOGGLE_AI);
  const [addPrompt] = useMutation(ADD_PROMPT);
  const [deletePrompt] = useMutation(DELETE_PROMPT);

  // Save Custom Prompt
  const handleSavePrompt = async () => {
    if (!newQuestion || !newAnswer) return;
    await addPrompt({
      variables: {
        input: {
          prompt: newQuestion,
          response: newAnswer,
          productId,
          description,
        },
      },
    });
    setNewQuestion('');
    setNewAnswer('');
    setShowModal(false);
    refetch();
  };

  // Delete Prompt
  const handleDeletePrompt = async (id: string) => {
    await deletePrompt({ variables: { promptId: id } });
    refetch();
  };

  // Generate New Prompts (REST API)
  const handleGeneratePrompts = async () => {
    if (!description) return;
    try {
      const res = await fetch(
        `https://dev-alby-chatbot.worldtradex.com/generate_qa`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description }),
        }
      );
      const generated = await res.json();
      // assume response like { data: [{ question: "", answer: "" }, ...] }
      if (generated?.data) {
        const formatted = generated.data.map((g: any) => ({
          prompt: g.question,
          response: g.answer,
        }));
        setSuggestions(formatted);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add suggestion into DB
  const handleAddSuggestion = async (sug: Prompt) => {
    await addPrompt({
      variables: {
        input: {
          prompt: sug.prompt,
          response: sug.response,
          productId,
          description,
        },
      },
    });
    refetch();
  };

  const prompts: Prompt[] = data?.getPromptsByProductId?.data || [];

  return (
    <Container fluid className="p-4 ">
      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-4">
          {/* Header */}
          <Row className="align-items-center mb-3">
            <Col xs={12} md={6}>
              <h5 className="fw-bold mb-0">AI Prompt Management</h5>
            </Col>
            <Col
              xs={12}
              md={6}
              className="d-flex justify-content-md-end justify-content-start mt-2 mt-md-0"
            >
              <Form.Check
                type="switch"
                id="enable-switch"
                label="Enable/Disable"
                className="fw-semibold"
                onChange={(e) =>
                  toggleAI({ variables: { toggle: e.target.checked } })
                }
              />
            </Col>
          </Row>

          {/* Product Description */}
          <div className="mb-4 mt-1">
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

          <Row>
            {/* Left Section - Your Prompts */}
            <Col xs={12} md={6} className="pe-md-3 mb-4 mb-md-0">
              <div className="d-flex justify-content-between align-items-center mb-3">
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

              {prompts.map((prompt, i) => (
                <Card key={prompt._id || i} className="mb-3 border-0 rounded-3 ">
                  <Card.Body className="p-3">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="fw-semibold">{prompt.prompt}</h6>
                        <p className="text-muted mb-0 small">
                          {prompt.response}
                        </p>
                      </div>
                      <div className="d-flex gap-2 ms-3">
                        <Button
                          size="sm"
                          variant="link"
                          className="p-1 text-danger"
                          onClick={() =>
                            prompt._id && handleDeletePrompt(prompt._id)
                          }
                        >
                          <Trash size={16} />
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </Col>

            {/* Right Section - Suggestions */}
            <Col xs={12} md={6} className="ps-md-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-semibold mb-0">AI Prompt Suggestions</h5>
                <button
                  className="btn_light_blue d-flex align-items-center gap-1"
                  onClick={handleGeneratePrompts}
                >
                  <RefreshCw size={14} /> Generate New Prompts
                </button>
              </div>

              {suggestions.length === 0 && (
                <p className="text-muted small">
                  Click "Generate New Prompts" to get suggestions.
                </p>
              )}

              {suggestions.map((sug, i) => (
                <Card
                  key={i}
                  className="mb-3 border-0 rounded-3 bg-light"
                >
                  <Card.Body className="p-3 d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="fw-semibold">{sug.prompt}</h6>
                      <p className="text-muted mb-2 small">{sug.response}</p>
                    </div>
                    <button
                      className="btn_light_blue d-flex align-items-center gap-1 "
                      onClick={() => handleAddSuggestion(sug)}
                    >
                      <Plus size={14} /> Add Prompt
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
          <button className="btn_dark_blue" onClick={handleSavePrompt}>
            Save Prompt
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

