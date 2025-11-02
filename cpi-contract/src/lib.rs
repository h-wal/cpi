use solana_program::{account_info::AccountInfo, entrypoint::ProgramResult, pubkey::Pubkey, entrypoint, invoke, Instruction};

entrypoint!(process_instruction);

pub fn process_instruction(
    publicKey: &PubKey,
    accounts: &[AccountInfo],
    instruction_data: &[u8]
) -> ProgramResult{

    let mut iter = accounts.iter();
    let data_account = next_account_info(&mut iter);

    let instruction_01 = Instruction{
        program_id: *double_contract_address.key,
        accounts: vec![AccountMeta{
            is_signer: true,
            is_writable: true,
            pubkey: *data_account.key
        }],
        data: vec![]
    };

    invoke(&instruction, &[data_account]);
    Ok(())
}