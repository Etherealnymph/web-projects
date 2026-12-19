.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

.field public final synthetic f$1:Landroid/widget/EditText;

.field public final synthetic f$2:Ljava/lang/Object;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/RichEditText;

.field public final synthetic f$4:Lcom/etherealnymph/courseflow/RichEditorHelper;

.field public final synthetic f$5:Ljava/lang/Object;

.field public final synthetic f$6:Ljava/lang/Object;

.field public final synthetic f$7:Z

.field public final synthetic f$8:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/Store$Note;[I[ZZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/RichEditText;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$4:Lcom/etherealnymph/courseflow/RichEditorHelper;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$2:Ljava/lang/Object;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$5:Ljava/lang/Object;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$6:Ljava/lang/Object;

    iput-boolean p8, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$7:Z

    iput-object p9, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;ZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$2:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/RichEditText;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$4:Lcom/etherealnymph/courseflow/RichEditorHelper;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$5:Ljava/lang/Object;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$6:Ljava/lang/Object;

    iput-boolean p8, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$7:Z

    iput-object p9, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 26

    move-object/from16 v0, p0

    iget v1, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    iget-object v2, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$6:Ljava/lang/Object;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$5:Ljava/lang/Object;

    iget-object v4, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$2:Ljava/lang/Object;

    iget-object v5, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    packed-switch v1, :pswitch_data_52

    goto :goto_2a

    :pswitch_10
    move-object v6, v5

    check-cast v6, Lcom/etherealnymph/courseflow/TodosScreen;

    iget-object v7, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    move-object v8, v4

    check-cast v8, Lcom/etherealnymph/courseflow/Store$Todo;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/RichEditText;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$4:Lcom/etherealnymph/courseflow/RichEditorHelper;

    move-object v11, v3

    check-cast v11, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    move-object v12, v2

    check-cast v12, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    iget-boolean v13, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$7:Z

    iget-object v14, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/Sheet;

    invoke-static/range {v6 .. v14}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$5ZHraGnynoP8N3VtiErA8k4M6dU(Lcom/etherealnymph/courseflow/TodosScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;ZLcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :goto_2a
    move-object v15, v5

    check-cast v15, Lcom/etherealnymph/courseflow/NotesScreen;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    iget-object v5, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/RichEditText;

    iget-object v6, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$4:Lcom/etherealnymph/courseflow/RichEditorHelper;

    move-object/from16 v19, v4

    check-cast v19, Lcom/etherealnymph/courseflow/Store$Note;

    move-object/from16 v20, v3

    check-cast v20, [I

    move-object/from16 v21, v2

    check-cast v21, [Z

    iget-boolean v2, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$7:Z

    iget-object v0, v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/Sheet;

    move-object/from16 v16, v1

    move-object/from16 v17, v5

    move-object/from16 v18, v6

    move/from16 v22, v2

    move-object/from16 v23, v0

    invoke-static/range {v15 .. v23}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$R8lq7FZr7EVd21MwViJd8rJILgc(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/Store$Note;[I[ZZLcom/etherealnymph/courseflow/Sheet;)V

    return-void

    nop

    :pswitch_data_52
    .packed-switch 0x0
        :pswitch_10
    .end packed-switch
.end method
