import React, { useEffect, useState } from 'react';
import { Grid, Typography } from '@mui/material';
import manimage from '../../../src/assets/men-pict.gif';
import womenimage from '../../../src/assets/women-pict.gif';
import { useLocation } from 'react-router-dom';
import RemarkInfoReplyCard from './RemarkInfoReplyCard';
import DepthCount from '../../Components/Common/DepthCount';
import PreviewComponent from './RemarkReplyPreview';
import RemarksLayout from './RemarksLayout';
/**
 * to display the remark tree and allow user to reply to the remark 
 * @returns 
 */
function RemarkTreeList() {
  const location = useLocation();
  const { expandedRemarkData, remarkdata, id, parentid } = location.state || {};
  const filteredRemarkData = Array.isArray(remarkdata) && expandedRemarkData?.id != null
    ? remarkdata.filter((item: any) => item.id !== expandedRemarkData.id)
    : remarkdata;
  const { parentcountvalue, tree } = DepthCount(filteredRemarkData, parentid ? parentid : id);
  const [expandedReplyContainer, setExpandedReplyContainer] = useState<string | null>(null);
  const [expandedDiaryContainer, setExpandedDiaryContainer] = useState<string | null>(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [textareaValue, setTextAreaValue] = useState(null);
  const [replyTitleValue, setReplyTitleValue] = useState<string | null>(null);
  const [selectedRemarkReply, setSelectedRemarkReply] = useState(null);
  const [remarktitle, setRemarkTitle] = useState(null);


  useEffect(() => {
    setExpandedReplyContainer(id)

  }, [id])

  /**
   * display the preview of the remarks if the preview is selected
   * @param data 
   * @param id 
   */
  const handlePreviewClick = (data: any, id: any, remarkTitle: any) => {

    setPreviewData(data);
    setRemarkTitle(remarkTitle);
    setReplyTitleValue(data.textField);
    setTextAreaValue(data.textarea);
    setIsPreviewVisible(true);
    setSelectedRemarkReply(id)

  };

  /**
   * handle the return from the preview
   */
  const handleReturnClick = () => {
    setIsPreviewVisible(false);
    setPreviewData(null);
  };

  /**
   * to toggle the  reply container with the remark no
   * @param remarkNo 
   */
  const handleToggleReplyContainer = (remarkNo: any) => {
    const idStr = String(remarkNo);
    setExpandedDiaryContainer(null);
    setExpandedReplyContainer((prev) => (prev === idStr ? null : idStr));
  };

  /**
   * to toggle the  diary card
   * @param remarkNo 
   */
  const handleToggleAddDiarycard = (remarkNo: any) => {
    const idStr = String(remarkNo);
    setExpandedReplyContainer(null);
    setExpandedDiaryContainer((prev) => (prev === idStr ? null : idStr));
  };
  /**
   * render the tree node
   * @param nodes 
   * @returns 
   */
  const renderTree = (nodes: any): JSX.Element => (
    <Grid container spacing={2}>
      {nodes.map((node: any) => {
        return (
          <Grid item key={node.item.id} xs={12}>
            <RemarkInfoReplyCard
              key={node.item.id}
              image={node.item.memberIcon != null && node.item.memberIcon != '' ? node.item.memberIcon : manimage}
              name={node.item.memberName}
              remarkTitle={node.item.title}
              remarkText={node.item.text}
              date={node.item.date}
              remarkNo={node.item.remarkNo}
              depth={node.item.depth}
              isReplyContainerOpen={expandedReplyContainer === String(node.item.id)}
              onToggle={() => handleToggleReplyContainer(node.item.id)}
              isAddDiaryContainerOpen={expandedDiaryContainer === String(node.item.id)}
              onToggleAddDiary={() => handleToggleAddDiarycard(node.item.id)}
              onPreviewClick={handlePreviewClick}
              replyTitleValue={selectedRemarkReply === node.item.id ? replyTitleValue : null}
              textareaValue={selectedRemarkReply ? node.item.id === selectedRemarkReply ? textareaValue : '' : ""}
              id={node.item.id}
              parentId={node.item.remarks}
              type={node.item.type}
              memberId={node.item.memberId ?? node.item.memberid}
            />
            {node.children.length > 0 && renderTree(node.children)}
          </Grid>
        );
      })}
    </Grid>
  );

  return (
    <RemarksLayout>
      <Grid className='container-remarkdetails'>
        {isPreviewVisible && previewData ? (
          <PreviewComponent
            onReturnClick={handleReturnClick}
            data={previewData}
            remarktitle={remarktitle}
            selectedRemarkReply={selectedRemarkReply}
          />
        ) : (
          <>
            <Grid className="heading-container">
              <Typography className="heading">発言</Typography>
            </Grid>

            {expandedRemarkData && (parentcountvalue == 0 || parentcountvalue > 0) && (
              <>

                <RemarkInfoReplyCard
                  key={expandedRemarkData.id}
                  image={
                    expandedRemarkData.memberIcon != null &&
                      expandedRemarkData.memberIcon !== ''
                      ? expandedRemarkData.memberIcon
                      : manimage
                  }
                  name={expandedRemarkData.memberName}
                  remarkTitle={expandedRemarkData.title}
                  remarkText={expandedRemarkData.text}
                  date={expandedRemarkData.date}
                  remarkNo={expandedRemarkData.remarkNo}
                  depth={`Re-${parentcountvalue}`}
                  isReplyContainerOpen={expandedReplyContainer === String(expandedRemarkData.id)}
                  onToggle={() => handleToggleReplyContainer(expandedRemarkData.id)}
                  isAddDiaryContainerOpen={expandedDiaryContainer === String(expandedRemarkData.id)}
                  onToggleAddDiary={() => handleToggleAddDiarycard(expandedRemarkData.id)}
                  onPreviewClick={handlePreviewClick}
                  replyTitleValue={selectedRemarkReply === expandedRemarkData.id ? replyTitleValue : null}
                  textareaValue={selectedRemarkReply ? expandedRemarkData.id === selectedRemarkReply ? textareaValue : '' : ""}
                  id={expandedRemarkData.id}
                  parentId={expandedRemarkData.remarks}
                  type={expandedRemarkData.type}
                  memberId={expandedRemarkData.memberId ?? expandedRemarkData.memberid}
                />
              </>
            )}
            {tree && <Grid>{renderTree(tree)}</Grid>}
          </>
        )}
      </Grid>
    </RemarksLayout>
  );
}

export default RemarkTreeList;
